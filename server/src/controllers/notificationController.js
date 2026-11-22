import Notification from '../models/Notification.js'
import { asyncHandler } from '../utils/asyncHandler.js'
export const listNotifications = asyncHandler(async (req, res) => {
  const data = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30).lean()
  const unread = await Notification.countDocuments({ userId: req.user._id, read: false })
  res.json({ success: true, data, unread })
})
export const markNotificationRead = asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { read: true }, { new: true })
  if (!item) return res.status(404).json({ success: false, message: 'Notification not found' })
  res.json({ success: true, data: item })
})
export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, read: false }, { read: true })
  res.json({ success: true, message: 'All notifications marked as read' })
})
