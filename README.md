# SportsSync MU

SportsSync MU is a university sports-club portal with a public member experience, MongoDB-backed member workflows, and a protected administrator dashboard. The existing dark navy and white card UI is preserved.

## Features

- Full member registration with profile photo, phone, student ID, department, batch, session, and optional gender.
- Pending, approved, and rejected membership workflow. Only approved members can sign in.
- Secure JWT authentication, editable member profile, password change, registered-events view, and notifications.
- Login-history tracking with student identity, time, IP address, browser, device, and operating system.
- Event registration tracking and participation status.
- Executive Committee CRUD with photo, social links, contact details, and biography.
- Events, notices, and multi-image Cloudinary gallery APIs.
- Gallery search, category filter, image preview, and lightbox on the public site.
- Admin dashboard with approval controls, data views, Recharts analytics, activity logs, and Excel downloads.
- ExcelJS exports for users, members, registrations, login history, committee, events, notices, and gallery data.

## Requirements

- Node.js 20 or later
- MongoDB 7 or later, local or hosted
- A Cloudinary account for uploading profile, committee, event, and gallery images

## Setup

1. Install packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure it.

3. Create the initial administrator:

   ```bash
   npm run seed:admin
   ```

4. Seed the existing committee members plus additional sample members, events, and notices:

   ```bash
   npm run seed:content
   ```

5. Start the portal:

   ```bash
   npm start
   ```

Visit `http://localhost:5000`. Do not open `index.html` directly when using login, registrations, uploads, or dashboard features; those need the API server. Administrators are redirected to `/admin.html` after sign-in. Members are redirected to `/profile.html`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP server port. Defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Long random secret used to sign sessions. |
| `JWT_EXPIRES_IN` | No | Token lifetime. Defaults to `7d`. |
| `CLIENT_URL` | No | Allowed browser origin. Defaults to all origins for local development. |
| `CLOUDINARY_CLOUD_NAME` | For image uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For image uploads | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For image uploads | Cloudinary API secret. |
| `ADMIN_NAME` | For admin seed | Initial administrator display name. |
| `ADMIN_EMAIL` | For admin seed | Initial administrator email. |
| `ADMIN_PASSWORD` | For admin seed | Initial administrator password. |

## API overview

All JSON APIs are under `/api`. Routes requiring an authenticated user accept `Authorization: Bearer <token>`.

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/auth/me`, `PATCH /api/auth/profile`, `PATCH /api/auth/change-password`
- `GET /api/auth/notifications`, `PATCH /api/auth/notifications/:id/read`
- Public reads: `GET /api/committee`, `GET /api/events`, `GET /api/notices`, `GET /api/gallery`
- Member actions: `POST /api/events/:eventId/register`, `GET /api/registrations/mine`
- Admin routes: `/api/admin/dashboard`, `/api/admin/users`, `/api/admin/login-history`, `/api/admin/activity-logs`, `/api/admin/exports/:type`
- Admin CRUD: `/api/committee`, `/api/events`, `/api/notices`, `/api/gallery`, and `/api/registrations`

## Notes

- The admin dashboard loads Recharts from its official UMD CDN bundle. It requires an internet connection for charts to render; all other application functionality uses installed npm packages.
- Uploads are stored in Cloudinary and only the secure URL and public ID are stored in MongoDB.
- The application records administrator actions for event, notice, member approval, and gallery changes.
