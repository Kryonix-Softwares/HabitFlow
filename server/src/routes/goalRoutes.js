import {Router} from 'express'
import {listGoals,createGoal,updateGoal,deleteGoal} from '../controllers/goalController.js'
const r=Router()
r.get('/',listGoals); r.post('/',createGoal); r.put('/:id',updateGoal); r.delete('/:id',deleteGoal)
export default r
