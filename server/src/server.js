import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'
import { startReminderJobs } from './jobs/reminders.js'
import User from './models/User.js'

const port = Number(process.env.PORT) || 5000
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function connectWithRetry() {
  // Keep the process alive during temporary Atlas/network outages instead of exiting
  // and making nodemon repeatedly restart the application.
  while (true) {
    try {
      await connectDB()
      console.log('MongoDB connected successfully')
      return
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}`)
      console.error('Retrying database connection in 5 seconds...')
      await sleep(5000)
    }
  }
}

async function startServer() {
  await connectWithRetry()

  try {
    // Legacy compatibility migration; only affects accounts without this field.
    const migration = await User.updateMany(
      { emailVerified: { $exists: false } },
      { $set: { emailVerified: true } }
    )
    if (migration.modifiedCount) console.log(`Updated ${migration.modifiedCount} legacy user record(s).`)
  } catch (error) {
    // A migration failure should be visible but must not kill the API process.
    console.error('User verification migration failed:', error.message)
  }

  startReminderJobs()
  app.listen(port, () => console.log(`HabitFlow API running on port ${port}`))
}

startServer().catch(error => {
  console.error('Fatal server startup error:', error)
  process.exitCode = 1
})
