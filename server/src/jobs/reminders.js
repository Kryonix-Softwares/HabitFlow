import cron from 'node-cron'
import Habit from '../models/Habit.js'
import HabitLog from '../models/HabitLog.js'
import User from '../models/User.js'
import Notification from '../models/Notification.js'
import { sendMail } from '../utils/mailer.js'
import { isScheduled, localDateString } from '../utils/date.js'

let schedulerStarted = false
let jobRunning = false

function localClock(timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timeZone || 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return `${values.hour}:${values.minute}`
}

function previousDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day - 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}

async function sendUserMail(user, subject, message, title) {
  if (user.notificationPreferences?.email === false || !user.email) return
  try {
    await sendMail({ to: user.email, subject, text: message, html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><h2>${title}</h2><p>${message.replace(/\n/g, '<br>')}</p><p>— HabitFlow Team</p></div>` })
    return true
  } catch (error) {
    console.error(`Email delivery failed for ${user.email}:`, error.message)
    return false
  }
}

async function sendHabitReminders() {
  const habits = await Habit.find({ status: 'active', 'reminder.enabled': true, 'reminder.time': { $type: 'string' } }).lean()
  for (const habit of habits) {
    try {
      const user = await User.findById(habit.userId).select('name email timezone notificationPreferences status')
      if (!user || user.status !== 'active' || !user.notificationPreferences?.reminders) continue
      const today = localDateString(user.timezone || 'Asia/Kolkata')
      if (!isScheduled(habit, today)) continue
      const isReminderTime = habit.reminder.time === localClock(user.timezone)
      let notification = await Notification.findOne({ userId: user._id, habitId: habit._id, reminderDate: today })
      // Create at the configured time, but retry an unsent email on later scheduler ticks.
      if (!notification && !isReminderTime) continue
      if (!notification) {
        try {
          notification = await Notification.create({
            userId: user._id, habitId: habit._id, reminderDate: today,
            title: 'Habit reminder', message: `It's time for your habit: ${habit.title}. Take a small step today.`,
            type: user.notificationPreferences?.inApp === false ? 'system' : 'reminder',
            read: user.notificationPreferences?.inApp === false,
            emailSent: user.notificationPreferences?.email === false
          })
        } catch (error) {
          if (error.code === 11000) notification = await Notification.findOne({ userId: user._id, habitId: habit._id, reminderDate: today })
          else throw error
        }
      }
      if (notification && notification.emailSent !== true) {
        if (user.notificationPreferences?.email === false) notification.emailSent = true
        else notification.emailSent = await sendUserMail(user, `HabitFlow reminder: ${habit.title}`, `Hello ${user.name},\n\nIt's time for your habit: ${habit.title}. Take a small step today.`, 'Your habit reminder')
        await notification.save()
      }
    } catch (error) {
      console.error(`Reminder processing failed for habit ${habit._id}:`, error.message)
    }
  }
}

async function notifyMissedHabits() {
  const users = await User.find({ role: 'user', status: 'active' }).select('name email timezone notificationPreferences')
  for (const user of users) {
    try {
      // Create missed logs shortly after midnight; retry any unsent missed emails on later ticks.
      const now = localClock(user.timezone || 'Asia/Kolkata')
      const [hour, minute] = now.split(':').map(Number)
      const creationWindow = hour === 0 && minute <= 5
      const today = localDateString(user.timezone || 'Asia/Kolkata')
      const dueDate = previousDate(today)
      const habits = await Habit.find({ userId: user._id, status: 'active', startDate: { $lte: dueDate }, $or: [{ endDate: null }, { endDate: { $gte: dueDate } }] }).lean()
      for (const habit of habits) {
        try {
          if (!isScheduled(habit, dueDate)) continue
          let log = await HabitLog.findOne({ userId: user._id, habitId: habit._id, date: dueDate, status: 'missed' })
          if (!log && !creationWindow) continue
          if (!log) {
            try {
              log = await HabitLog.create({ userId: user._id, habitId: habit._id, date: dueDate, status: 'missed', scheduleVersion: habit.scheduleVersion || 1, missedEmailSent: user.notificationPreferences?.email === false })
            } catch (error) {
              if (error.code === 11000) log = await HabitLog.findOne({ userId: user._id, habitId: habit._id, date: dueDate, status: 'missed' })
              else throw error
            }
          }
          if (!log) continue
          const message = `Hello ${user.name},\n\nYou did not complete "${habit.title}" within its scheduled timeline for ${dueDate}. You can continue with your next scheduled activity. Small consistent steps matter.`
          if (user.notificationPreferences?.inApp !== false) {
            const reminderKey = `missed:${dueDate}`
            const existing = await Notification.findOne({ userId: user._id, habitId: habit._id, reminderDate: reminderKey })
            if (!existing) {
              try { await Notification.create({ userId: user._id, habitId: habit._id, reminderDate: reminderKey, title: 'Habit missed', message: `You did not complete ${habit.title} by the end of ${dueDate}.`, type: 'missed', emailSent: true }) }
              catch (error) { if (error.code !== 11000) throw error }
            }
          }
          if (log.missedEmailSent !== true) {
            log.missedEmailSent = await sendUserMail(user, `HabitFlow: activity not completed — ${habit.title}`, message, 'Activity not completed')
            await log.save()
          }
        } catch (error) {
          if (error.code !== 11000) console.error(`Missed activity processing failed for ${habit.title}:`, error.message)
        }
      }
    } catch (error) {
      console.error(`Missed activity check failed for ${user.email}:`, error.message)
    }
  }
}

export function startReminderJobs() {
  if (schedulerStarted) return
  schedulerStarted = true
  cron.schedule('* * * * *', async () => {
    if (jobRunning) return
    jobRunning = true
    try {
      await sendHabitReminders()
      await notifyMissedHabits()
    } catch (error) {
      // Catch every scheduler-level error so a background job never terminates Node.
      console.error('HabitFlow scheduled jobs failed:', error.stack || error.message)
    } finally {
      jobRunning = false
    }
  }, { timezone: 'UTC' })
  console.log('HabitFlow notification scheduler started (minute checks; user-local timezones).')
}
