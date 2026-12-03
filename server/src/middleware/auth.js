import jwt from 'jsonwebtoken'
import User from '../models/User.js'
export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ success:false, message:'Authentication required' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.id)
    if (!user || user.status !== 'active') return res.status(401).json({ success:false, message:'Account unavailable' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ success:false, message:'Invalid or expired token' })
  }
}
export const authorize = (...roles) => (req,res,next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success:false, message:'Insufficient permissions' })
  next()
}
