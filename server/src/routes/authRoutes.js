import {Router} from 'express'
import {register,login,me,verifyEmail,resendVerification} from '../controllers/authController.js'
import {protect} from '../middleware/auth.js'
const r=Router()
r.post('/register',register); r.post('/verify-email',verifyEmail); r.post('/resend-verification',resendVerification); r.post('/login',login); r.get('/me',protect,me)
export default r
