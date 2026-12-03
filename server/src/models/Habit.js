import mongoose from 'mongoose'
const habitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  category: { type: String, default: 'Personal', trim: true },
  habitType: { type: String, enum: ['good','bad'], default: 'good' },
  frequency: { type: String, enum: ['daily','weekly','monthly'], required: true },
  schedule: {
    weekdays: [{ type: Number, min: 1, max: 7 }],
    monthDays: [{ type: Number, min: 1, max: 31 }],
    monthlyLastDay: { type: Boolean, default: false }
  },
  target: { count: { type: Number, default: 1, min: 1 }, period: { type: String, enum: ['day','week','month'], default: 'day' } },
  priority: { type: String, enum: ['low','medium','high'], default: 'medium' },
  startDate: { type: String, required: true },
  endDate: { type: String, default: null },
  reminder: { enabled: { type: Boolean, default: false }, time: { type: String, default: null } },
  status: { type: String, enum: ['active','paused','archived'], default: 'active' },
  scheduleVersion: { type: Number, default: 1 }
}, { timestamps: true })
habitSchema.index({ userId: 1, status: 1, frequency: 1 })
export default mongoose.model('Habit', habitSchema)
