import mongoose from 'mongoose'
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  type: { type: String, default: 'info' },
  read: { type: Boolean, default: false },
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', default: null },
  reminderDate: { type: String, default: null },
  emailSent: { type: Boolean, default: false }
}, { timestamps: true })
schema.index({ userId: 1, createdAt: -1 })
schema.index({ userId: 1, habitId: 1, reminderDate: 1 }, { unique: true, partialFilterExpression: { reminderDate: { $type: 'string' }, habitId: { $type: 'objectId' } } })
export default mongoose.model('Notification', schema)
