import {Router} from 'express'
import {listHabits,getHabit,createHabit,updateHabit,setHabitStatus,deleteHabit,todayHabits,completeHabit,undoHabit} from '../controllers/habitController.js'
const r=Router()
r.get('/today',todayHabits)
r.post('/:habitId/complete',completeHabit)
r.delete('/:habitId/complete',undoHabit)
r.get('/',listHabits); r.post('/',createHabit)
r.get('/:id',getHabit); r.put('/:id',updateHabit); r.patch('/:id/status',setHabitStatus); r.delete('/:id',deleteHabit)
export default r
