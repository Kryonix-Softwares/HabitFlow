import User from "../models/User.js";
import Habit from "../models/Habit.js";
import HabitLog from "../models/HabitLog.js";
import Category from "../models/Category.js";
import AuditLog from "../models/AuditLog.js";
import Goal from "../models/Goal.js";
import crypto from "crypto";
import { sendMail } from "../utils/mailer.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const dashboard = asyncHandler(async (req, res) => {
  const [users, activeUsers, habits, completions, newUsers] = await Promise.all(
    [
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "user", status: "active" }),
      Habit.countDocuments(),
      HabitLog.countDocuments({ status: "completed" }),
      User.countDocuments({
        role: "user",
        createdAt: { $gte: new Date(Date.now() - 30 * 86400000) },
      }),
    ],
  );
  res.json({
    success: true,
    data: { users, activeUsers, habits, completions, newUsers },
  });
});
export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1),
    limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = { role: "user" };
  if (req.query.search)
    filter.$or = [
      { name: { $regex: req.query.search, $options: "i" } },
      { email: { $regex: req.query.search, $options: "i" } },
    ];
  if (req.query.status) filter.status = req.query.status;
  const [data, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});
export const changeUserStatus = asyncHandler(async (req, res) => {
  if (!["pending", "active", "inactive", "suspended"].includes(req.body.status))
    return res.status(400).json({ success: false, message: "Invalid status" });
  const user = await User.findOne({ _id: req.params.id, role: "user" });
  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });
  const wasActive = user.status === "active";
  user.status = req.body.status;
  await user.save();
  let activationEmailSent = null;
  if (!wasActive && user.status === "active") {
    try {
      await sendMail({
        to: user.email,
        subject: "Your HabitFlow account is activated",
        text: `Hello ${user.name},\n\nYour HabitFlow account has been approved and activated. You can now log in using your registered email address and password: ${process.env.CLIENT_URL || "http://localhost:5173"}/login\n\nWelcome to HabitFlow.`,
        html: `<div style="font-family:Arial;max-width:560px;margin:auto"><h2>Your HabitFlow account is activated!</h2><p>Hello ${user.name},</p><p>Your registration has been reviewed and approved. Your account is now active.</p><p>You can log in using your registered email address and password.</p><p><a href="${process.env.CLIENT_URL || "http://localhost:5173"}/login" style="background:#7161e6;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Login to HabitFlow</a></p></div>`,
      });
      activationEmailSent = true;
    } catch (error) {
      activationEmailSent = false;
      console.error("Activation email failed:", error.message);
    }
  }
  await AuditLog.create({
    actorId: req.user._id,
    action: "USER_STATUS_CHANGED",
    targetType: "User",
    targetId: user._id,
    details: { status: req.body.status, activationEmailSent },
    ipAddress: req.ip,
  });
  const safe = await User.findById(user._id).select(
    "-password -emailVerificationToken -emailVerificationExpires",
  );
  res.json({
    success: true,
    data: safe,
    activationEmailSent,
    message:
      activationEmailSent === false
        ? "Account activated, but the notification email could not be sent. Check SMTP settings."
        : "User status updated successfully.",
  });
});
export const listCategories = asyncHandler(async (req, res) =>
  res.json({ success: true, data: await Category.find().sort({ name: 1 }) }),
);
export const createCategory = asyncHandler(async (req, res) => {
  if (!req.body.name?.trim())
    return res
      .status(400)
      .json({ success: false, message: "Category name is required" });
  const category = await Category.create({
    name: req.body.name,
    description: req.body.description || "",
    icon: req.body.icon || "sparkles",
  });
  await AuditLog.create({
    actorId: req.user._id,
    action: "CATEGORY_CREATED",
    targetType: "Category",
    targetId: category._id,
    ipAddress: req.ip,
  });
  res.status(201).json({ success: true, data: category });
});
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    {
      name: req.body.name,
      description: req.body.description,
      icon: req.body.icon,
      status: req.body.status,
    },
    { new: true, runValidators: true },
  );
  if (!category)
    return res
      .status(404)
      .json({ success: false, message: "Category not found" });
  await AuditLog.create({
    actorId: req.user._id,
    action: "CATEGORY_UPDATED",
    targetType: "Category",
    targetId: category._id,
    ipAddress: req.ip,
  });
  res.json({ success: true, data: category });
});
export const auditLogs = asyncHandler(async (req, res) =>
  res.json({
    success: true,
    data: await AuditLog.find()
      .populate("actorId", "name email")
      .sort({ createdAt: -1 })
      .limit(100),
  }),
);
export const platformReports = asyncHandler(async (req, res) => {
  const [usersByMonth, habitsByCategory] = await Promise.all([
    User.aggregate([
      { $match: { role: "user" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Habit.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);
  res.json({ success: true, data: { usersByMonth, habitsByCategory } });
});

export const getUserDetail = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: "user" }).select(
    "-password -emailVerificationToken -emailVerificationExpires",
  );
  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });
  const [habits, logs, goals] = await Promise.all([
    Habit.find({ userId: user._id }).sort({ createdAt: -1 }),
    HabitLog.find({ userId: user._id })
      .populate("habitId", "title category frequency")
      .sort({ date: -1, createdAt: -1 }),
    Goal.find({ userId: user._id })
      .populate("linkedHabits", "title")
      .sort({ createdAt: -1 }),
  ]);
  res.json({
    success: true,
    data: {
      user,
      habits,
      logs,
      goals,
      recordCounts: {
        habits: habits.length,
        logs: logs.length,
        goals: goals.length,
        completed: logs.filter((x) => x.status === "completed").length,
      },
    },
  });
});
export const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: "user" });
  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });
  const {
    name,
    email,
    phone,
    city,
    occupation,
    timezone,
    status,
    notificationPreferences,
  } = req.body;
  const wasActive = user.status === "active";
  if (name !== undefined) {
    if (!String(name).trim())
      return res
        .status(400)
        .json({ success: false, message: "Name is required" });
    user.name = String(name).trim();
  }
  if (email !== undefined) {
    const normalized = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
      return res
        .status(400)
        .json({ success: false, message: "Enter a valid email" });
    const duplicate = await User.findOne({
      email: normalized,
      _id: { $ne: user._id },
    });
    if (duplicate)
      return res
        .status(409)
        .json({
          success: false,
          message: "Email already belongs to another account",
        });
    if (normalized !== user.email) {
      user.email = normalized;
      user.emailVerified = false;
      const raw = crypto.randomBytes(32).toString("hex");
      user.emailVerificationToken = crypto
        .createHash("sha256")
        .update(raw)
        .digest("hex");
      user.emailVerificationExpires = new Date(Date.now() + 30 * 60 * 1000);
      const link = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-email?token=${raw}`;
      await sendMail({
        to: normalized,
        subject: "Verify your updated HabitFlow email",
        text: `Verify your updated email within 30 minutes: ${link}`,
        html: `<p>Please verify your updated email address.</p><p><a href="${link}">Verify email</a></p>`,
      });
    }
  }
  if (phone !== undefined) {
    const clean = String(phone).replace(/[\s()-]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(clean))
      return res
        .status(400)
        .json({ success: false, message: "Enter a valid mobile number" });
    const duplicate = await User.findOne({
      phone: clean,
      _id: { $ne: user._id },
    });
    if (duplicate)
      return res
        .status(409)
        .json({
          success: false,
          message: "Mobile number already belongs to another account",
        });
    user.phone = clean;
  }
  if (city !== undefined) user.city = String(city).trim();
  if (occupation !== undefined) user.occupation = String(occupation).trim();
  if (timezone !== undefined) user.timezone = timezone;
  if (status !== undefined) {
    if (!["pending", "active", "inactive", "suspended"].includes(status))
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    user.status = status;
  }
  if (notificationPreferences !== undefined)
    user.notificationPreferences = {
      ...(user.notificationPreferences || {}),
      ...notificationPreferences,
    };
  await user.save();
  let activationEmailSent = null;
  if (!wasActive && user.status === "active") {
    try {
      await sendMail({
        to: user.email,
        subject: "Your HabitFlow account is activated",
        text: `Hello ${user.name}, your account is active. Log in with your registered email and password: ${process.env.CLIENT_URL || "http://localhost:5173"}/login`,
        html: `<p>Hello ${user.name}, your HabitFlow account is now active.</p><p><a href="${process.env.CLIENT_URL || "http://localhost:5173"}/login">Login to HabitFlow</a> using your registered email and password.</p>`,
      });
      activationEmailSent = true;
    } catch (e) {
      activationEmailSent = false;
      console.error("Activation email failed:", e.message);
    }
  }
  await AuditLog.create({
    actorId: req.user._id,
    action: "USER_PROFILE_UPDATED",
    targetType: "User",
    targetId: user._id,
    details: { fields: Object.keys(req.body) },
    ipAddress: req.ip,
  });
  const safe = await User.findById(user._id).select(
    "-password -emailVerificationToken -emailVerificationExpires",
  );
  res.json({ success: true, data: safe, activationEmailSent });
});
