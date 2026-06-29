import { pool } from '../lib/db'

export interface User {
  id: string
  fullname: string
  email: string
  password: string
  created_at: Date
  updated_at: Date
}

export type PublicUser = Omit<User, 'password'>

export interface CreateUserInput {
  fullname: string
  email: string
  password: string
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const { rows } = await pool.query<User>(
    `INSERT INTO users (fullname, email, password)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [input.fullname, input.email, input.password],
  )
  return rows[0]
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const { rows } = await pool.query<User>(
    'SELECT * FROM users WHERE email = $1 LIMIT 1',
    [email],
  )
  return rows[0] ?? null
}

export async function findUserById(id: string): Promise<User | null> {
  const { rows } = await pool.query<User>(
    'SELECT * FROM users WHERE id = $1 LIMIT 1',
    [id],
  )
  return rows[0] ?? null
}

export function toPublicUser(user: User): PublicUser {
  const { password: _, ...rest } = user
  return rest
}
