import 'dotenv/config'
import app from './app.js'
import {connectDB} from './config/db.js'
import {startReminderJobs} from './jobs/reminders.js'
import User from './models/User.js'
const port=process.env.PORT||5000
try { await connectDB(); await User.updateMany({emailVerified:{$exists:false}},{emailVerified:true}); startReminderJobs(); app.listen(port,()=>console.log(`HabitFlow API running on ${port}`)) }
catch(error){ console.error('Startup failed:',error.message); process.exit(1) }
