import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendMail } from '../utils/mailer.js'
const tokenFor = user => jwt.sign({ id:user._id, role:user.role }, process.env.JWT_SECRET, { expiresIn:'7d' })
const safeUser = user => ({ id:user._id, name:user.name, email:user.email, role:user.role, timezone:user.timezone, status:user.status, emailVerified:user.emailVerified, notificationPreferences:user.notificationPreferences, onboardingCompleted:user.onboardingCompleted })
export const register = asyncHandler(async (req,res) => {
 const {name,email,password,phone,city,occupation,timezone}=req.body;
 const normalized=(email||'').trim().toLowerCase();
 const cleanPhone=String(phone||'').replace(/[\s()-]/g,'');
 if(!name?.trim()||!normalized||!password||password.length<8||!/^\+?[0-9]{10,15}$/.test(cleanPhone)) return res.status(400).json({success:false,message:'Enter your name, valid email, mobile number and a password of at least 8 characters.'});
 const exists=await User.findOne({$or:[{email:normalized},{phone:cleanPhone}]});
 if(exists) return res.status(409).json({success:false,message:exists.email===normalized?'This email is already registered.':'This mobile number is already registered.'});
 const user=await User.create({name:name.trim(),email:normalized,phone:cleanPhone,city:String(city||'').trim(),occupation:String(occupation||'').trim(),password:await bcrypt.hash(password,12),timezone:timezone||'Asia/Kolkata',role:'user',emailVerified:false,status:'pending'});
 // Registration is saved first; an SMTP outage must never crash the API or undo registration.
 try {
   await sendMail({
     to: user.email,
     subject: 'HabitFlow registration received',
     text: `Hello ${user.name},\n\nWe have received your HabitFlow registration request. Your account is pending administrator approval and is expected to be activated within 24 hours. You will receive another email with the login link as soon as it is approved.\n\nPlease do not share your password with anyone.\n\nHabitFlow Team`,
     html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222"><h2>Registration received</h2><p>Hello ${user.name},</p><p>We have received your HabitFlow registration request.</p><p>Your account is pending administrator approval and is expected to be activated within <strong>24 hours</strong>. We will email you again with the login link once it is approved.</p><p>Thank you for joining HabitFlow.</p><p>— HabitFlow Team</p></div>`
   });
 } catch (error) { console.error(`Registration email failed for ${user.email}:`, error.message); }
 res.status(201).json({success:true,message:'Registration submitted. Your account is pending approval and is expected to be activated within 24 hours. A confirmation email will be sent if email delivery is available.'});
})
export const verifyEmail=asyncHandler(async(req,res)=>{
 const token=String(req.body.token||''); const hash=crypto.createHash('sha256').update(token).digest('hex')
 const user=await User.findOne({emailVerificationToken:hash,emailVerificationExpires:{$gt:new Date()}})
 if(!user) return res.status(400).json({success:false,message:'Verification link is invalid or expired. Register again or request a new link.'})
 user.emailVerified=true;user.emailVerificationToken=undefined;user.emailVerificationExpires=undefined;await user.save()
 res.json({success:true,message:'Email verified successfully. You can now sign in.'})
})

export const resendVerification=asyncHandler(async(req,res)=>{
 const email=(req.body.email||'').trim().toLowerCase();const user=await User.findOne({email}).select('+emailVerificationToken +emailVerificationExpires')
 if(!user||user.role!=='user'||user.emailVerified)return res.json({success:true,message:'If this account needs verification, a new link has been sent.'})
 const raw=crypto.randomBytes(32).toString('hex');user.emailVerificationToken=crypto.createHash('sha256').update(raw).digest('hex');user.emailVerificationExpires=new Date(Date.now()+30*60*1000);await user.save()
 const link=`${process.env.CLIENT_URL||'http://localhost:5173'}/verify-email?token=${raw}`
 await sendMail({to:user.email,subject:'Your HabitFlow verification link',text:`Verify your email within 30 minutes: ${link}`,html:`<p>Verify your HabitFlow email address.</p><p><a href="${link}">Verify email</a></p><p>This link expires in 30 minutes.</p>`})
 res.json({success:true,message:'A new verification link has been sent.'})
})
export const login = asyncHandler(async (req,res) => {
 const user=await User.findOne({email:(req.body.email||'').trim().toLowerCase()}).select('+password')
 if(!user||!(await bcrypt.compare(req.body.password||'',user.password))) return res.status(401).json({success:false,message:'Invalid email or password'})
 if(user.status==='pending') return res.status(403).json({success:false,message:'Your registration is under review. Your account will be activated within 24 hours. Please wait for the confirmation email.'})
 if(user.status!=='active') return res.status(403).json({success:false,message:'Your account is inactive or suspended. Please contact the administrator.'})
 
 res.json({success:true,token:tokenFor(user),user:safeUser(user)})
})
export const me=asyncHandler(async(req,res)=>res.json({success:true,user:safeUser(req.user)}))
