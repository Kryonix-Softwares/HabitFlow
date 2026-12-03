# HabitFlow notification and stability fixes

## What changed

- Registration now sends a confirmation email explaining that the account is pending admin approval and is expected to be activated within 24 hours. A temporary SMTP failure is logged and does not undo registration or crash the API.
- Admin approval continues to activate the account and sends the user a login email. The admin API response reports whether the activation email was sent.
- Scheduled habits that remain incomplete after their due date are recorded as `missed` shortly after midnight in the user's timezone. The user receives an in-app notification and an email.
- Reminder notifications are processed once per habit per local date. Failed reminder/missed-activity emails remain pending and are retried by the scheduler.
- Scheduler work is guarded against overlapping runs and catches per-user/per-habit failures so a background task cannot terminate the Node process.
- MongoDB startup now retries temporary connection failures every five seconds instead of exiting immediately and triggering repeated nodemon restarts.

## Install and run locally

1. Open a terminal in `server` and run `npm ci`.
2. Copy `.env.example` to `.env` and fill in the values below.
3. Run `npm run dev`.
4. In another terminal, open `client`, run `npm ci`, configure `VITE_API_URL` if required by your deployment, then run `npm run dev`.

## Required server environment variables

- `MONGODB_URI`: MongoDB Atlas connection string, including the database name.
- `JWT_SECRET`: a new, long random secret (at least 32 characters).
- `CLIENT_URL`: the deployed frontend origin, without a trailing slash.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`: SMTP credentials. For Gmail, use a Google App Password, not the normal account password.
- `MAIL_FROM`: sender name and email, for example `HabitFlow <your-email@gmail.com>`.

## Important deployment notes

- Set the same environment variables in the backend hosting provider's environment settings. Do not upload `.env` to GitHub or include it in deployment artifacts.
- The notification scheduler runs inside the backend process. Keep one backend instance active for predictable scheduling; multiple replicas can race on the same minute even though database uniqueness prevents most duplicate records.
- Set each user's timezone correctly in their profile. The default is `Asia/Kolkata`.
- The 24-hour period is the stated admin-review target; account activation still happens when an administrator approves the request. It is not an automatic approval timer.
- Email delivery cannot be guaranteed until valid SMTP credentials are configured and verified in the deployed environment.
