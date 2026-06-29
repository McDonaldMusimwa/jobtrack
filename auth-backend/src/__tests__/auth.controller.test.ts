// Mocks must be declared before any imports that use them
jest.mock('../lib/db', () => ({ pool: {}, initDb: jest.fn() }))

jest.mock('../lib/jwt', () => ({
  signToken: jest.fn(() => 'test.jwt.token'),
}))

jest.mock('../models/user.model', () => ({
  createUser: jest.fn(),
  findUserByEmail: jest.fn(),
  toPublicUser: jest.fn((user: Record<string, unknown>) => {
    const { password: _p, ...rest } = user
    return rest
  }),
}))

jest.mock('bcryptjs', () => ({
  hash: jest.fn(() => Promise.resolve('$2b$12$hashed')),
  compare: jest.fn(() => Promise.resolve(true)),
}))

import request from 'supertest'
import express from 'express'
import bcrypt from 'bcryptjs'
import authRoutes from '../routes/auth.routes'
import * as userModel from '../models/user.model'

// Minimal Express app — mirrors what index.ts does
const app = express()
app.use(express.json())
app.use('/auth', authRoutes)

const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  fullname: 'Jane Doe',
  email: 'jane@example.com',
  password: '$2b$12$hashed',
  created_at: new Date('2024-01-01T00:00:00Z'),
  updated_at: new Date('2024-01-01T00:00:00Z'),
}

const mockPublicUser = (({ password: _p, ...rest }) => rest)(mockUser)

// ─────────────────────────────────────────────────────────────
// POST /auth/signup
// ─────────────────────────────────────────────────────────────
describe('POST /auth/signup', () => {
  beforeEach(() => {
    ;(userModel.findUserByEmail as jest.Mock).mockResolvedValue(null)
    ;(userModel.createUser as jest.Mock).mockResolvedValue(mockUser)
    ;(userModel.toPublicUser as jest.Mock).mockReturnValue(mockPublicUser)
  })

  it('201 – returns user (without password) and token on valid input', async () => {
    const res = await request(app).post('/auth/signup').send({
      fullname: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepass',
    })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('token', 'test.jwt.token')
    expect(res.body.user).toMatchObject({ email: 'jane@example.com', fullname: 'Jane Doe' })
    expect(res.body.user).not.toHaveProperty('password')
  })

  it('201 – hashes the password before storing', async () => {
    await request(app).post('/auth/signup').send({
      fullname: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepass',
    })

    expect(bcrypt.hash).toHaveBeenCalledWith('securepass', 12)
    expect(userModel.createUser).toHaveBeenCalledWith(
      expect.objectContaining({ password: '$2b$12$hashed' }),
    )
  })

  it('400 – when fullname is missing', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({ email: 'jane@example.com', password: 'securepass' })

    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/required/)
  })

  it('400 – when password is shorter than 8 characters', async () => {
    const res = await request(app).post('/auth/signup').send({
      fullname: 'Jane Doe',
      email: 'jane@example.com',
      password: 'short',
    })

    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/8 characters/)
  })

  it('409 – when email is already registered', async () => {
    ;(userModel.findUserByEmail as jest.Mock).mockResolvedValue(mockUser)

    const res = await request(app).post('/auth/signup').send({
      fullname: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepass',
    })

    expect(res.status).toBe(409)
    expect(res.body.message).toMatch(/already exists/)
  })

  it('500 – on unexpected database error', async () => {
    ;(userModel.createUser as jest.Mock).mockRejectedValue(new Error('DB connection lost'))

    const res = await request(app).post('/auth/signup').send({
      fullname: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepass',
    })

    expect(res.status).toBe(500)
    expect(res.body.message).toBe('Internal server error')
  })
})

// ─────────────────────────────────────────────────────────────
// POST /auth/signin
// ─────────────────────────────────────────────────────────────
describe('POST /auth/signin', () => {
  beforeEach(() => {
    ;(userModel.findUserByEmail as jest.Mock).mockResolvedValue(mockUser)
    ;(userModel.toPublicUser as jest.Mock).mockReturnValue(mockPublicUser)
    ;(bcrypt.compare as jest.Mock).mockResolvedValue(true)
  })

  it('200 – returns user and token on valid credentials', async () => {
    const res = await request(app).post('/auth/signin').send({
      email: 'jane@example.com',
      password: 'securepass',
    })

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('token', 'test.jwt.token')
    expect(res.body.user).toMatchObject({ email: 'jane@example.com' })
    expect(res.body.user).not.toHaveProperty('password')
  })

  it('400 – when email is missing', async () => {
    const res = await request(app).post('/auth/signin').send({ password: 'securepass' })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/required/)
  })

  it('400 – when password is missing', async () => {
    const res = await request(app).post('/auth/signin').send({ email: 'jane@example.com' })
    expect(res.status).toBe(400)
  })

  it('401 – when user does not exist', async () => {
    ;(userModel.findUserByEmail as jest.Mock).mockResolvedValue(null)

    const res = await request(app).post('/auth/signin').send({
      email: 'nobody@example.com',
      password: 'securepass',
    })

    expect(res.status).toBe(401)
    expect(res.body.message).toMatch(/Invalid/)
  })

  it('401 – when password does not match', async () => {
    ;(bcrypt.compare as jest.Mock).mockResolvedValue(false)

    const res = await request(app).post('/auth/signin').send({
      email: 'jane@example.com',
      password: 'wrongpassword',
    })

    expect(res.status).toBe(401)
    expect(res.body.message).toMatch(/Invalid/)
  })

  it('500 – on unexpected database error', async () => {
    ;(userModel.findUserByEmail as jest.Mock).mockRejectedValue(new Error('Timeout'))

    const res = await request(app).post('/auth/signin').send({
      email: 'jane@example.com',
      password: 'securepass',
    })

    expect(res.status).toBe(500)
  })
})
