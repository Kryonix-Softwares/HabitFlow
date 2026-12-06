
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { protect, authorize } from './middleware/auth.js'
import authRoutes from './routes/authRoutes.js'
import habitRoutes from './routes/habitRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import goalRoutes from './routes/goalRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import { notFound, errorHandler } from './middleware/errors.js'
import mongoose from 'mongoose'

const app = express()

// Allowed frontend origins
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://kryonixhabitflow.vercel.app',
  ...configuredOrigins
])

app.use(helmet())

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true)
    }
    return callback(null, false)
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json({ limit: '1mb' }))

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false
}))

app.get('/api/v1/health', (req, res) => res.json({
  success: true,
  message: 'HabitFlow API is running',
  database: mongoose.connection.readyState === 1
    ? 'connected'
    : 'disconnected'
}))

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/notifications', protect, notificationRoutes)
app.use('/api/v1/habits', protect, habitRoutes)
app.use('/api/v1/reports', protect, reportRoutes)
app.use('/api/v1/profile', protect, profileRoutes)
app.use('/api/v1/goals', protect, goalRoutes)
app.use("/api/v1/tasks", protect, taskRoutes)
app.use('/api/v1/admin', protect, authorize('admin'), adminRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
