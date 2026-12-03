import Habit from '../models/Habit.js'
import HabitLog from '../models/HabitLog.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { localDateString,isScheduled } from '../utils/date.js'

function shiftDate(date,delta) { const [y,m,d]=date.split('-').map(Number); const x=new Date(Date.UTC(y,m-1,d+delta)); return x.toISOString().slice(0,10) }
function dateRange(start,end) { const out=[]; for(let d=start;d<=end;d=shiftDate(d,1)) out.push(d); return out }
export const overview = asyncHandler(async (req,res) => {
  const today=localDateString(req.user.timezone)
  const habits=await Habit.find({userId:req.user._id,status:'active'})
  const todays=habits.filter(h=>isScheduled(h,today))
  const logs=await HabitLog.find({userId:req.user._id,date:today,status:'completed'})
  const total=await Habit.countDocuments({userId:req.user._id,status:'active'})
  res.json({success:true,data:{activeHabits:total,scheduledToday:todays.length,completedToday:logs.length,pendingToday:Math.max(0,todays.length-logs.length)}})
})
export const reportRange = asyncHandler(async (req,res) => {
  const today=localDateString(req.user.timezone)
  const end=req.query.end && req.query.end<=today ? req.query.end : today
  const start=req.query.start && req.query.start<=end ? req.query.start : shiftDate(end,-29)
  const dates=dateRange(start,end)
  const habits=await Habit.find({userId:req.user._id})
  const logs=await HabitLog.find({userId:req.user._id,date:{$gte:start,$lte:end},status:'completed'})
  const logSet=new Set(logs.map(l=>`${l.habitId}:${l.date}`))
  const perHabit=habits.map(h=>{
    const scheduled=dates.filter(d=>isScheduled(h,d))
    const completed=scheduled.filter(d=>logSet.has(`${h._id}:${d}`)).length
    return {habitId:h._id,title:h.title,category:h.category,scheduled:scheduled.length,completed,rate:scheduled.length?Math.round(completed/scheduled.length*100):0}
  }).filter(x=>x.scheduled>0)
  const scheduledTotal=perHabit.reduce((a,h)=>a+h.scheduled,0)
  const completedTotal=perHabit.reduce((a,h)=>a+h.completed,0)
  const daily=dates.map(date=>{
    const scheduled=habits.filter(h=>isScheduled(h,date))
    const completed=scheduled.filter(h=>logSet.has(`${h._id}:${date}`)).length
    return {date,scheduled:scheduled.length,completed}
  })
  res.json({success:true,data:{start,end,scheduledTotal,completedTotal,completionRate:scheduledTotal?Math.round(completedTotal/scheduledTotal*100):0,perHabit,daily}})
})
