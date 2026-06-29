import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { initDb } from './lib/db'
import authRoutes from './routes/auth.routes'

const app = express()
const PORT = process.env.PORT ?? 4001

app.use(cors())
app.use(express.json())

app.use('/auth', authRoutes)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auth-backend' })
})

initDb()
  .then(() => {
    console.log('Database ready')
    app.listen(PORT, () => console.log(`Auth backend running on port ${PORT}`))
  })
  .catch((err) => {
    console.error('Failed to initialise database:', err)
    process.exit(1)
  })
