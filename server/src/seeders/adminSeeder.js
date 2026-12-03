import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
await connectDB();
const email = (process.env.ADMIN_EMAIL || "admin@example.com")
  .trim()
  .toLowerCase();
const password = process.env.ADMIN_PASSWORD || "ChangeThisPassword123!";
if (password.length < 12)
  throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
const passwordHash = await bcrypt.hash(password, 12);
let admin = await User.findOne({ email });
if (!admin) {
  admin = await User.create({
    name: process.env.ADMIN_NAME || "HabitFlow Admin",
    email,
    phone: "0000000000",
    password: passwordHash,
    role: "admin",
    status: "active",
    emailVerified: true,
    timezone: "Asia/Kolkata",
  });
  console.log(`Admin created: ${email}`);
} else {
  admin.name = process.env.ADMIN_NAME || admin.name || "HabitFlow Admin";
  admin.password = passwordHash;
  admin.role = "admin";
  admin.status = "active";
  admin.emailVerified = true;
  await admin.save();
  console.log(`Existing account promoted/reset as admin: ${email}`);
}
const names = [
  "Health",
  "Fitness",
  "Learning",
  "Career",
  "Productivity",
  "Personal Growth",
  "Finance",
  "Mindfulness",
];
for (const name of names)
  await Category.updateOne(
    { name },
    { $setOnInsert: { name, icon: "sparkles", status: "active" } },
    { upsert: true },
  );
console.log("Default categories ensured.");
process.exit(0);
