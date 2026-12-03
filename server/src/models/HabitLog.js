import mongoose from 'mongoose'
const habitLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ['completed','missed'], required: true },
  completedAt: { type: Date, default: null },
  scheduleVersion: { type: Number, default: 1 },
  missedEmailSent: { type: Boolean, default: false }
}, { timestamps: true })
habitLogSchema.index({ userId: 1, habitId: 1, date: 1 }, { unique: true })
habitLogSchema.index({ userId: 1, date: 1 })
export default mongoose.model('HabitLog', habitLogSchema)
