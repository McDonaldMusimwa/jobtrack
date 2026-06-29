import { Pool } from 'pg'

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export async function initDb(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      fullname    VARCHAR(255)        NOT NULL,
      email       VARCHAR(255) UNIQUE NOT NULL,
      password    VARCHAR(255)        NOT NULL,
      created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
    )
  `)
}
