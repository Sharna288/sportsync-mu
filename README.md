# 🏆 SportsSync MU

**A Smart Sports Club & Event Management Platform for Metropolitan University**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Database: MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb\&logoColor=white)](https://www.mongodb.com/)
[![Backend: Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js\&logoColor=white)](https://nodejs.org/)
[![Framework: Express.js](https://img.shields.io/badge/Framework-Express.js-000000?logo=express\&logoColor=white)](https://expressjs.com/)
[![Authentication: JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens\&logoColor=white)](https://jwt.io/)
[![Image Storage: Cloudinary](https://img.shields.io/badge/Image%20Storage-Cloudinary-3448C5?logo=cloudinary\&logoColor=white)](https://cloudinary.com/)

---

## 📌 Overview

**SportsSync MU** is a university sports-club portal designed for **Metropolitan University students and administrators**. The platform provides a centralized digital space for accessing sports-club information, events, notices, executive committee members, registrations, galleries, and member services.

The system combines a public-facing member experience with a protected administrator dashboard. Students can register for membership, maintain their profiles, explore upcoming events, register for events, view notices and gallery content, and receive notifications. Administrators can manage members, events, committee members, notices, registrations, gallery content, and platform activities through a dedicated dashboard.

SportsSync MU aims to make sports-club management more organized, accessible, secure, and efficient while increasing student participation in university sports activities.

## 🌐 Live Demo

- Listed preview URL: https://sportsync-mu.vercel.app (availability not verified during this revision).
- GitHub repository: https://github.com/Sharna288/sportsync-mu
- If a custom domain is configured later, replace this URL with the production domain in the docs and deployment notes.

---

## 🎯 Problem Statement

Sports-club information is often distributed across different communication channels, making it difficult for students to find updated information about events, notices, committee members, registrations, and club activities.

SportsSync MU addresses this problem by providing a **single centralized platform** where students can access important sports-club information and administrators can efficiently manage club activities and member data.

---

## 👥 Target Users

### 🎓 Students / Members

* Create and manage their accounts
* Apply for club membership
* View their membership status
* Browse sports events
* Register for events
* View registered events
* Read notices
* Explore the club gallery
* Manage personal profiles
* Receive notifications

### 🛡️ Administrators

* Manage members
* Approve, reject, or review membership applications
* Manage events and registrations
* Manage executive committee members
* Publish and manage notices
* Upload and manage gallery images
* Monitor login history and system activities
* View analytics and export data

### 🧑‍🏫 Teachers / Organizers

* Create sports events and manage events they created
* Review and approve registrations for their events

---

# ✨ Features

## 🔐 Authentication & Membership

* **Member Registration** — Students can submit their information and apply for club membership.
* **Membership Approval Workflow** — Applications can be pending, approved, or rejected by administrators.
* **Secure Login** — Approved members can securely sign in using JWT-based authentication.
* **Role-Based Access Control** — Student members, teachers/organizers, and administrators have separate permissions.
* **Password Security** — Passwords are securely hashed before being stored in MongoDB.
* **Password Change** — Authenticated members can update their passwords securely.
* **JWT Sessions** — Authentication sessions are managed using JSON Web Tokens.

---

## 👤 User Profile

Members can manage their personal information through their profile dashboard.

Profile information includes:

* Name
* Email
* Student ID
* Phone
* Department
* Batch
* Session
* Gender
* Profile Photo

Members can also:

* Edit profile information
* Change password
* View registered events
* View notifications
* Check membership status

---

## 🏅 Event Management

Administrators can manage university sports events through complete CRUD operations.

### Admin can:

* Create events
* View events
* Update events
* Delete events
* Manage event information
* Monitor event registrations
* Update participation status

### Members can:

* Browse upcoming events
* View event details
* Register for events
* View their registered events
* Track participation status

---

## 👔 Executive Committee Management

The system provides a dedicated executive committee section containing:

* Member name
* Position
* Department
* Biography
* Profile photo
* Contact information
* Social media links

Administrators can create, update, and delete committee members.

---

## 📢 Notice Management

Administrators can publish and manage important club announcements.

Features include:

* Create notice
* Edit notice
* Delete notice
* View notices
* Publish important announcements

Members can access the latest notices from the public portal.

---

## 🖼️ Gallery Management

SportsSync MU includes a multi-image gallery powered by **Cloudinary**.

### Features:

* Upload multiple images
* Image captions
* Image categories
* Search gallery
* Filter by category
* Image preview
* Lightbox viewing
* Admin image management
* Image deletion

Images are stored in Cloudinary while the image URL and public ID are stored in MongoDB.

---

## 🔔 Notifications

Members can receive notifications for important account and club activities.

Features include:

* Notification list
* Read/unread status
* Mark notification as read
* Event and membership-related notifications

---

## 🔎 Login History & Activity Tracking

The system maintains login and administrative activity records for improved security and accountability.

Login history may include:

* Student identity
* Login time
* IP address
* Browser
* Device
* Operating system

Administrators can also monitor important system activities such as:

* Member approval
* Event changes
* Notice changes
* Gallery modifications

---

## 📊 Admin Dashboard

The protected administrator dashboard provides centralized control over the platform.

### Dashboard includes:

* Member statistics
* Event statistics
* Registration statistics
* Committee management
* Event management
* Notice management
* Gallery management
* Login history
* Activity logs
* Analytics
* Data export

Charts and analytics help administrators understand platform activity and participation.

---

## 📥 Data Export

Administrators can export important system data in Excel format.

Supported exports include:

* Users
* Members
* Event registrations
* Login history
* Committee members
* Events
* Notices
* Gallery data

**ExcelJS** is used for generating downloadable Excel files.

---

# 🧩 Main Modules

| Module                      | Description                                                                         |
| --------------------------- | ----------------------------------------------------------------------------------- |
| 🔐 **Authentication**       | Registration, login, JWT authentication, role-based access, and password management |
| 👤 **User Profile**         | Profile viewing, editing, password change, registered events, and notifications     |
| 🏅 **Event Management**     | Event creation, updating, deletion, viewing, and registration                       |
| 👔 **Committee Management** | Executive committee member CRUD and profile information                             |
| 📢 **Notice Management**    | Club announcements and notice CRUD                                                  |
| 🖼️ **Gallery Management**  | Multi-image upload, search, filtering, preview, and deletion                        |
| 🔔 **Notification System**  | Member notifications and read/unread tracking                                       |
| 📊 **Admin Dashboard**      | Analytics, management controls, activity logs, and data views                       |
| 🔎 **Login History**        | Tracks authentication activity and device information                               |
| 📥 **Data Export**          | Excel exports for important platform data                                           |

---

# 🛠️ Technology Stack

| Layer                      | Technology              |
| -------------------------- | ----------------------- |
| **Frontend**               | HTML5, CSS3, JavaScript |
| **Backend**                | Node.js, Express.js     |
| **Database**               | MongoDB with Mongoose   |
| **Authentication**         | JSON Web Token (JWT)    |
| **Password Security**      | bcryptjs                |
| **Image Storage**          | Cloudinary              |
| **File Upload**            | Multer                  |
| **Data Export**            | ExcelJS                 |
| **Charts & Analytics**     | Recharts                |
| **Version Control**        | Git & GitHub            |
| **API Testing**            | Postman                 |
| **Environment Management** | dotenv                  |

### Why This Technology Stack?

Node.js and Express.js provide a lightweight and efficient backend for RESTful APIs, while MongoDB provides flexible document-based data storage. JWT enables secure authentication and role-based access control. Cloudinary handles image storage efficiently, while Multer manages image uploads. Git and GitHub support collaborative development and version control.

---

# 🏗️ System Architecture

```text
                  ┌──────────────────────┐
                  │   Student / Admin    │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │  HTML/CSS/JavaScript │
                  │      Frontend        │
                  └──────────┬───────────┘
                             │
                         REST API
                             │
                             ▼
                  ┌──────────────────────┐
                  │  Node.js + Express   │
                  │      Backend         │
                  └───────┬───────┬──────┘
                          │       │
                 JWT Auth │       │ Image Upload
                          │       │
                          ▼       ▼
                 ┌────────────┐ ┌─────────────┐
                 │  MongoDB   │ │  Cloudinary │
                 │  Database  │ │Image Storage│
                 └────────────┘ └─────────────┘
```

### Authentication Flow

```text
User
  │
  ▼
Login / Register
  │
  ▼
Express API
  │
  ▼
MongoDB
  │
  ▼
JWT Token
  │
  ▼
Protected Resources
```

---

# 📁 Project Structure

```text
sportsync-mu/
│
├── public/
│   ├── index.html
│   ├── profile.html
│   ├── admin.html
│   ├── login.html
│   └── ...
│
├── css/
│   └── ...
│
├── js/
│   ├── app.js
│   ├── profile.js
│   ├── admin.js
│   └── ...
│
├── config/
│   └── cloudinary.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── upload.js
│   └── ...
│
├── models/
│   ├── User.js
│   ├── GalleryItem.js
│   └── ...
│
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── gallery.js
│   ├── events.js
│   ├── committee.js
│   └── ...
│
├── scripts/
│   ├── seed-admin.js
│   └── seed-content.js
│
├── server.js
├── app.js
├── package.json
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

---

# 🚀 Getting Started

## Prerequisites

Before running the project, install:

* Node.js 20 or later
* MongoDB 7 or later, or MongoDB Atlas (not required for local development)
* Cloudinary account for image uploads
* Git

---

## 1. Clone the Repository

```bash
git clone https://github.com/Sharna288/sportsync-mu.git
cd sportsync-mu
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Copy:

```text
.env.example
```

to:

```text
.env
```

Then configure the values below when using MongoDB Atlas or another MongoDB deployment:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

> Never commit the `.env` file to GitHub.

---

## 4. Create the Initial Administrator

```bash
npm run seed:admin
```

---

## 5. Seed Sample Content

To add existing committee members and sample members, events, and notices:

```bash
npm run seed:content
```

---

## 6. Start the Application

For local development, start the app and its bundled local MongoDB replica set:

```bash
npm run dev
```

Local database files are persisted in `.cache/sportsync-local-db` and are excluded from Git. The development server also inserts the sample committee, events, notices, and achievements if they are missing. It does not use or overwrite `MONGODB_URI` in `.env`.

To run against the MongoDB deployment configured in `.env`, use:

```bash
npm start
```

For automatic server restarts while using Atlas, use `npm run dev:atlas`.

Open:

```text
http://localhost:5000
```

> Do not open `index.html` directly when using authentication, registration, image uploads, or dashboard functionality. These features require the Node.js API server.

---

# 🔗 API Overview

All APIs are available under:

```text
/api
```

Protected routes require:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Authentication

```http
POST /api/auth/register
POST /api/auth/login

GET   /api/auth/me
PATCH /api/auth/profile
PATCH /api/auth/change-password
```

### Notifications

```http
GET   /api/auth/notifications
PATCH /api/auth/notifications/:id/read
```

### Public APIs

```http
GET /api/committee
GET /api/events
GET /api/notices
GET /api/gallery
```

### Member APIs

```http
POST /api/events/:eventId/register
GET  /api/registrations/mine
```

### Admin APIs

```http
GET /api/admin/dashboard
GET /api/admin/users
GET /api/admin/login-history
GET /api/admin/activity-logs
GET /api/admin/exports/:type
```

### Admin CRUD APIs

```http
/api/committee
/api/events
/api/notices
/api/gallery
/api/registrations
```

---

# ☁️ Cloudinary Image Storage

SportsSync MU uses Cloudinary for storing:

* Profile photos
* Committee photos
* Event images
* Gallery images

The upload flow is:

```text
User / Admin
      │
      ▼
Multer
      │
      ▼
Cloudinary
      │
      ├── secure_url
      └── public_id
             │
             ▼
          MongoDB
```

Only the Cloudinary URL and public ID are stored in MongoDB. This keeps the database lightweight and makes image management easier.

---

# 🔒 Security

SportsSync MU includes several security mechanisms:

* JWT-based authentication
* Password hashing with bcryptjs
* Role-based authorization
* Protected admin routes
* Protected member routes
* Environment-based secrets
* Input validation
* Login activity tracking
* Administrative activity logging

---

# 📅 Project Development Timeline

| Phase       | Activities                                        |
| ----------- | ------------------------------------------------- |
| **Phase 1** | Planning, requirement analysis, GitHub setup      |
| **Phase 2** | Authentication and membership workflow            |
| **Phase 3** | User profile and event registration               |
| **Phase 4** | Event, committee, and notice management           |
| **Phase 5** | Cloudinary gallery and image management           |
| **Phase 6** | Admin dashboard, analytics, and exports           |
| **Phase 7** | Testing, debugging, deployment, and documentation |

---

# ⚠️ Risks & Challenges

* **Authentication Security** — implementing secure JWT authentication and role-based authorization.
* **Image Management** — efficiently handling profile, committee, event, and gallery images through Cloudinary.
* **Database Design** — maintaining relationships between users, events, registrations, and other entities.
* **Access Control** — ensuring that only authorized administrators can perform management operations.
* **Data Integrity** — maintaining consistent membership, registration, and event data.
* **Deployment** — configuring environment variables, database access, and Cloudinary credentials correctly.
* **Time Management** — completing all planned modules within the academic project timeline.

---

# 🤝 Collaboration & Git Workflow

The project is developed collaboratively using Git and GitHub.

Recommended workflow:

```text
main
 │
 ├── sharna
 │
 └── ishrath
```

### Before starting work

```bash
git pull origin main
```

### After completing a feature

```bash
git add .
git commit -m "Add gallery image upload"
git push origin sharna
```

For major features, create a Pull Request and merge the completed work into `main` after testing.

### Example Commit Messages

```text
Add JWT authentication
Implement user profile update
Add event registration
Implement committee CRUD
Add Cloudinary gallery upload
Add admin dashboard analytics
Fix gallery delete issue
Update API documentation
```

---

# 🧪 Testing

The project can be tested using:

* Browser-based UI testing
* Postman API testing
* Authentication and authorization testing
* CRUD operation testing
* Image upload testing
* Database validation
* Responsive UI testing

Before deployment, all major user and administrator workflows should be tested.

### Automated event-registration tests

Run `npm test` to execute the Jest/Supertest integration suite against a temporary MongoDB replica set. Tests cover student role safety, role permissions, teacher event creation and review, successful/duplicate registration, concurrent capacity reservation, waitlisting, event overlap, default one-hour event duration, approval, cancellation, and FIFO promotion. Jest writes coverage output to `coverage/`.

For existing data, back up MongoDB and run `npm run migrate:event-capacity` once before enabling the updated registration flow. Transactions require MongoDB Atlas or another replica-set/sharded deployment.

## Technical documentation and evaluation

- [Audit and implementation mapping](docs/AUDIT_AND_PLAN.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [OpenAPI 3 specification](docs/openapi.yaml)
- [Postman collection](docs/SportsSync-MU.postman_collection.json)
- [Environment and deployment](docs/ENVIRONMENT_AND_DEPLOYMENT.md)
- [Usability evaluation kit](docs/usability-evaluation.md)
- [Project report revision draft](docs/PROJECT_REPORT.md)

---

# 🔮 Future Enhancements

Possible future improvements include:

* QR-based event attendance
* Email notifications
* Online payment integration for paid tournaments
* Real-time event updates
* Sports calendar
* Digital participation certificates
* Mobile application support
* Advanced sports analytics
* Live match score updates

---

# 🌟 Why SportsSync MU?

SportsSync MU is more than a basic sports-club website. It combines **membership management, authentication, event registration, committee management, notices, gallery management, analytics, notifications, and administrative workflows** into a single platform.

The project aims to improve communication between the university sports club and students while reducing manual administrative work and making sports-related information easier to access.

---

# 📜 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Development Team

**SportsSync MU**
Metropolitan University
Department of Computer Science and Engineering

Built with ❤️ using Node.js, Express.js, MongoDB, JWT, and Cloudinary.
