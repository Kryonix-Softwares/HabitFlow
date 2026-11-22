import cron from 'node-cron'
import Habit from '../models/Habit.js'
import User from '../models/User.js'
import Notification from '../models/Notification.js'
import { sendMail } from '../utils/mailer.js'

function localClock(timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timeZone || 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return { date: `${values.year}-${values.month}-${values.day}`, time: `${values.hour}:${values.minute}` }
}

export function startReminderJobs() {
  cron.schedule('* * * * *', async () => {
    try {
      const habits = await Habit.find({ status: 'active', 'reminder.enabled': true, 'reminder.time': { $type: 'string' } }).lean()
      for (const habit of habits) {
        const user = await User.findById(habit.userId).select('name email timezone notificationPreferences status')
        if (!user || user.status !== 'active' || !user.notificationPreferences?.reminders) continue
        let clock
        try { clock = localClock(user.timezone) } catch { clock = localClock('Asia/Kolkata') }
        if (habit.reminder.time !== clock.time) continue
        const alreadySent = await Notification.exists({ userId: user._id, habitId: habit._id, reminderDate: clock.date })
        if (alreadySent) continue
        const message = `It's time for your habit: ${habit.title}. Take a small step today.`
        let notification
        if (user.notificationPreferences?.inApp !== false) {
          try { notification = await Notification.create({ userId: user._id, habitId: habit._id, reminderDate: clock.date, title: 'Habit reminder', message, type: 'reminder' }) }
          catch (e) { if (e.code !== 11000) throw e; continue }
        }
        if (user.notificationPreferences?.email !== false && user.email) {
          try { await sendMail({ to: user.email, subject: `HabitFlow reminder: ${habit.title}`, text: message, html: `<p>${message}</p>` }) }
          catch (e) { console.error(`Reminder email failed for ${user.email}:`, e.message) }
        }
        // If in-app notifications are disabled, record a deduplication marker to prevent repeat emails.
        if (!notification) {
          try { await Notification.create({ userId: user._id, habitId: habit._id, reminderDate: clock.date, title: 'Reminder sent', message: 'Your scheduled habit reminder was processed.', type: 'system', read: true }) }
          catch (e) { if (e.code !== 11000) throw e }
        }
      }
    } catch (error) { console.error('Habit reminder job failed:', error.message) }
  })
  console.log('Habit reminder scheduler started (checks every minute).')
}
