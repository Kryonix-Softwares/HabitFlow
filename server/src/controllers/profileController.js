import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'
export const updateProfile = asyncHandler(async(req,res)=>{
  const allowed=['name','timezone','notificationPreferences']
  for(const key of allowed) if(req.body[key]!==undefined) req.user[key]=req.body[key]
  await req.user.save()
  res.json({success:true,user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,timezone:req.user.timezone,notificationPreferences:req.user.notificationPreferences,emailVerified:req.user.emailVerified}})
})
export const changePassword = asyncHandler(async(req,res)=>{
  const user=await User.findById(req.user._id).select('+password')
  if(!await bcrypt.compare(req.body.currentPassword||'',user.password)) return res.status(400).json({success:false,message:'Current password is incorrect'})
  if(!req.body.newPassword || req.body.newPassword.length<8) return res.status(400).json({success:false,message:'New password must be at least 8 characters'})
  user.password=await bcrypt.hash(req.body.newPassword,12); await user.save()
  res.json({success:true,message:'Password updated'})
})
