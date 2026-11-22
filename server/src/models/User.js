import mongoose from 'mongoose'
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true, default: '' },
  city: { type: String, trim: true, default: '' },
  occupation: { type: String, trim: true, default: '' },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user','admin'], default: 'user' },
  emailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String, select: false },
  emailVerificationExpires: { type: Date, select: false },
  timezone: { type: String, default: 'Asia/Kolkata' },
  status: { type: String, enum: ['pending','active','inactive','suspended'], default: 'pending' },
  onboardingCompleted: { type: Boolean, default: false },
  notificationPreferences: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: false },
    inApp: { type: Boolean, default: true },
    reminders: { type: Boolean, default: true }
  }
}, { timestamps: true })
export default mongoose.model('User', userSchema)
