import {Router} from 'express'
import {updateProfile,changePassword} from '../controllers/profileController.js'
const r=Router()
r.put('/',updateProfile); r.patch('/password',changePassword)
export default r
