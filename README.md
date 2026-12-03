# HabitFlow — MERN Habit Tracker

Responsive multi-user habit tracking platform with user and admin portals.

## Stack
- React + Vite + React Router + Axios + Recharts + Lucide
- Node.js + Express + MongoDB/Mongoose
- JWT authentication + bcryptjs + role-based access control
- Nodemailer SMTP email delivery + node-cron reminders

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas
- SMTP account (Gmail App Password or another SMTP provider) for email verification and reminders

## Setup
1. Extract the project.
2. Backend:
   ```bash
   cd server
   cp .env.example .env
   # Set MONGODB_URI, JWT_SECRET, ADMIN credentials and SMTP settings
   npm install
   npm run seed:admin
   npm run dev
   ```
3. Frontend (new terminal):
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

## Email configuration
Set these in `server/.env`:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`
- `SMTP_USER`, `SMTP_PASS`
- `MAIL_FROM`

For Gmail, enable 2-Step Verification and create an App Password. Do not use your normal Gmail password. Registration sends a single-use verification link that expires after 30 minutes. Unverified users cannot sign in. Habit reminders run every minute and send email plus create in-app notifications when a habit reminder time matches the user's timezone. Configure a reminder time on the habit and enable reminder/email preferences in the user profile.

## Admin portal
The seeded admin account signs in at the same login page and is redirected to `/admin`. Admin navigation is simplified. The user list supports search, status filtering and pagination. Open **View profile** to view/edit a user's profile and preferences, review all their habits, goals and check-in history, and inspect email verification status. Admin actions are audit logged.

Default admin credentials are configured using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`. The seeder creates the account if it does not already exist. Change the password immediately after first login.

## Product and security notes
- Check-ins do not accept a date from the client. The server derives the local date from the authenticated user's IANA timezone.
- Historical reports are read-only; admin activity history is also view-only.
- The email scheduler runs inside the API process. For multi-instance production deployments, move it to a dedicated worker and use a distributed lock/queue to prevent duplicate sends.
- The SMTP provider must be configured before user registration. If email delivery fails, registration is rolled back and the user receives an error.
- Before production, add refresh-token cookies, password reset, resend-verification flow, email delivery retry/queue, automated tests, backups, monitoring, and stronger admin MFA.
- Configure HTTPS and restrict CORS to your deployed frontend domain before production.


## Admin login and registration approval (updated)
1. Configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`.
2. From the `server` folder run `npm run seed:admin`. This creates the admin or promotes/resets the configured email as an active admin using the configured password.
3. Sign in at `/login` with those exact credentials.
4. New registrations are stored with `pending` status. Admin opens Admin Dashboard → User management → Pending approval → Approve.
5. On approval the user is activated and an activation email is sent with the login link. SMTP must be configured for email delivery.

Registration collects full name, email, mobile number, city/location, optional occupation and password. Pending users cannot sign in until approved.
