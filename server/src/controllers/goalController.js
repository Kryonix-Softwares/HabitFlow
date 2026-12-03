import Goal from '../models/Goal.js'
import Habit from '../models/Habit.js'
import { asyncHandler } from '../utils/asyncHandler.js'
export const listGoals=asyncHandler(async(req,res)=>res.json({success:true,data:await Goal.find({userId:req.user._id}).sort({createdAt:-1})}))
export const createGoal=asyncHandler(async(req,res)=>{
  if(!req.body.title?.trim()) return res.status(400).json({success:false,message:'Goal title is required'})
  const ids=req.body.linkedHabits||[]
  const owned=await Habit.countDocuments({_id:{$in:ids},userId:req.user._id})
  if(owned!==ids.length) return res.status(400).json({success:false,message:'One or more linked habits are invalid'})
  const goal=await Goal.create({userId:req.user._id,title:req.body.title,description:req.body.description||'',linkedHabits:ids,targetDate:req.body.targetDate||null})
  res.status(201).json({success:true,data:goal})
})
export const updateGoal=asyncHandler(async(req,res)=>{
  const goal=await Goal.findOneAndUpdate({ _id:req.params.id,userId:req.user._id },{ $set:{title:req.body.title,description:req.body.description,targetDate:req.body.targetDate,status:req.body.status,linkedHabits:req.body.linkedHabits} },{new:true,runValidators:true})
  if(!goal) return res.status(404).json({success:false,message:'Goal not found'})
  res.json({success:true,data:goal})
})
export const deleteGoal=asyncHandler(async(req,res)=>{
  const goal=await Goal.findOneAndDelete({_id:req.params.id,userId:req.user._id})
  if(!goal) return res.status(404).json({success:false,message:'Goal not found'})
  res.json({success:true,message:'Goal deleted'})
})
