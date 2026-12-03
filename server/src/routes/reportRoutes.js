import {Router} from 'express'
import {overview,reportRange} from '../controllers/reportController.js'
const r=Router()
r.get('/overview',overview); r.get('/range',reportRange)
export default r
