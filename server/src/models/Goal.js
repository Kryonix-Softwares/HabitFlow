import mongoose from 'mongoose'
const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 500 },
  linkedHabits: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Habit' }],
  targetDate: { type: String, default: null },
  status: { type: String, enum: ['active','completed','cancelled'], default: 'active' }
}, { timestamps: true })
export default mongoose.model('Goal', goalSchema)
