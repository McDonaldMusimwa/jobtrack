import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { createUser, findUserByEmail, toPublicUser } from '../models/user.model'
import { signToken } from '../lib/jwt'

export async function signup(req: Request, res: Response): Promise<void> {
  try {
    const { fullname, email, password } = req.body as Record<string, string>

    if (!fullname || !email || !password) {
      res.status(400).json({ message: 'fullname, email and password are required' })
      return
    }
    if (password.length < 8) {
      res.status(400).json({ message: 'Password must be at least 8 characters' })
      return
    }

    const existing = await findUserByEmail(email)
    if (existing) {
      res.status(409).json({ message: 'An account with that email already exists' })
      return
    }

    const hashed = await bcrypt.hash(password, 12)
    const user = await createUser({ fullname, email, password: hashed })
    const token = signToken({ sub: user.id, email: user.email })

    res.status(201).json({ user: toPublicUser(user), token })
  } catch (err) {
    console.error('[signup]', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export async function signin(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as Record<string, string>

    if (!email || !password) {
      res.status(400).json({ message: 'email and password are required' })
      return
    }

    const user = await findUserByEmail(email)
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' })
      return
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      res.status(401).json({ message: 'Invalid email or password' })
      return
    }

    const token = signToken({ sub: user.id, email: user.email })
    res.status(200).json({ user: toPublicUser(user), token })
  } catch (err) {
    console.error('[signin]', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}
