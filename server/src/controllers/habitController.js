import Habit from '../models/Habit.js'
import HabitLog from '../models/HabitLog.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { localDateString, isScheduled } from '../utils/date.js'

function validateSchedule(body) {
  if (!['daily','weekly','monthly'].includes(body.frequency)) throw Object.assign(new Error('Frequency must be daily, weekly or monthly'),{statusCode:400})
  if (body.frequency === 'weekly' && !(body.schedule?.weekdays || []).length) throw Object.assign(new Error('Select at least one weekday'),{statusCode:400})
  if (body.frequency === 'monthly' && !(body.schedule?.monthDays || []).length && !body.schedule?.monthlyLastDay) throw Object.assign(new Error('Select at least one monthly date'),{statusCode:400})
}
export const listHabits = asyncHandler(async (req,res) => {
  const filter = { userId:req.user._id }
  if (req.query.status) filter.status = req.query.status
  if (req.query.search) filter.title = { $regex:req.query.search, $options:'i' }
  res.json({ success:true,data:await Habit.find(filter).sort({createdAt:-1}) })
})
export const getHabit = asyncHandler(async (req,res) => {
  const habit = await Habit.findOne({ _id:req.params.id,userId:req.user._id })
  if (!habit) return res.status(404).json({success:false,message:'Habit not found'})
  res.json({success:true,data:habit})
})
export const createHabit = asyncHandler(async (req,res) => {
  validateSchedule(req.body)
  const today = localDateString(req.user.timezone)
  const payload = { ...req.body,userId:req.user._id,startDate:req.body.startDate || today,status:'active' }
  delete payload._id
  const habit = await Habit.create(payload)
  res.status(201).json({success:true,data:habit})
})
export const updateHabit = asyncHandler(async (req,res) => {
  const habit = await Habit.findOne({ _id:req.params.id,userId:req.user._id })
  if (!habit) return res.status(404).json({success:false,message:'Habit not found'})
  const allowed = ['title','description','category','habitType','frequency','schedule','target','priority','startDate','endDate','reminder']
  const changes = {}
  for (const key of allowed) if (req.body[key] !== undefined) changes[key] = req.body[key]
  if (changes.frequency || changes.schedule) validateSchedule({...habit.toObject(),...changes})
  if (changes.frequency || changes.schedule || changes.startDate || changes.endDate) changes.scheduleVersion = habit.scheduleVersion + 1
  Object.assign(habit,changes)
  await habit.save()
  res.json({success:true,data:habit})
})
export const setHabitStatus = asyncHandler(async (req,res) => {
  const allowed = ['active','paused','archived']
  if (!allowed.includes(req.body.status)) return res.status(400).json({success:false,message:'Invalid habit status'})
  const habit = await Habit.findOneAndUpdate({ _id:req.params.id,userId:req.user._id },{status:req.body.status},{new:true,runValidators:true})
  if (!habit) return res.status(404).json({success:false,message:'Habit not found'})
  res.json({success:true,data:habit})
})
export const deleteHabit = asyncHandler(async (req,res) => {
  const habit = await Habit.findOne({ _id:req.params.id,userId:req.user._id })
  if (!habit) return res.status(404).json({success:false,message:'Habit not found'})
  habit.status = 'archived'
  await habit.save()
  res.json({success:true,message:'Habit archived'})
})
export const todayHabits = asyncHandler(async (req,res) => {
  const today = localDateString(req.user.timezone)
  const habits = await Habit.find({userId:req.user._id,status:'active'})
  const scheduled = habits.filter(h=>isScheduled(h,today))
  const logs = await HabitLog.find({userId:req.user._id,date:today,habitId:{$in:scheduled.map(h=>h._id)}})
  const byId = new Map(logs.map(log=>[String(log.habitId),log]))
  const data = scheduled.map(h=>({habit:h,log:byId.get(String(h._id)) || null,completed:byId.get(String(h._id))?.status === 'completed'}))
  res.json({success:true,date:today,timezone:req.user.timezone,data,summary:{total:data.length,completed:data.filter(x=>x.completed).length,pending:data.filter(x=>!x.completed).length}})
})
export const completeHabit = asyncHandler(async (req,res) => {
  const today = localDateString(req.user.timezone)
  const habit = await Habit.findOne({_id:req.params.habitId,userId:req.user._id,status:'active'})
  if (!habit) return res.status(404).json({success:false,message:'Habit not found or inactive'})
  if (!isScheduled(habit,today)) return res.status(400).json({success:false,message:'This habit is not scheduled for today'})
  const log = await HabitLog.findOneAndUpdate(
    {userId:req.user._id,habitId:habit._id,date:today},
    {$set:{status:'completed',completedAt:new Date(),scheduleVersion:habit.scheduleVersion},$setOnInsert:{userId:req.user._id,habitId:habit._id,date:today}},
    {upsert:true,new:true,runValidators:true}
  )
  res.json({success:true,message:'Habit completed',data:log,canUndo:true})
})
export const undoHabit = asyncHandler(async (req,res) => {
  const today = localDateString(req.user.timezone)
  const log = await HabitLog.findOne({userId:req.user._id,habitId:req.params.habitId,date:today})
  if (!log) return res.status(404).json({success:false,message:'No check-in found for today'})
  await HabitLog.deleteOne({_id:log._id})
  res.json({success:true,message:'Today’s check-in was undone'})
})
