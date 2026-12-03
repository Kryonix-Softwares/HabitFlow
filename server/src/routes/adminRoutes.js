import {Router} from 'express'
import {dashboard,listUsers,changeUserStatus,listCategories,createCategory,updateCategory,auditLogs,platformReports,getUserDetail,updateUserProfile} from '../controllers/adminController.js'
const r=Router()
r.get('/dashboard',dashboard)
r.get('/users',listUsers); r.get('/users/:id',getUserDetail); r.put('/users/:id',updateUserProfile); r.patch('/users/:id/status',changeUserStatus)
r.get('/categories',listCategories); r.post('/categories',createCategory); r.put('/categories/:id',updateCategory)
r.get('/audit-logs',auditLogs); r.get('/reports',platformReports)
export default r
