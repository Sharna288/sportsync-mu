# SportSync MU: Smart Sports Club and Event Management Platform

**Project team:** Sharna Akther (232-115-288) and Ishrath Mahzhabin Khan (232-115-305), Team WebWeave  
**Institution:** Metropolitan University  
**Report status:** Source-based revision draft, updated 2026-12-16. Automated test results, four anonymous SUS submissions, and facilitator-reported task completion results are documented.

## Abstract

SportSync MU is a web platform for centralizing sports-club information and member workflows. The existing implementation uses Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs, and a static HTML/CSS/JavaScript frontend. It includes student membership approval, profiles, event browsing and registration, club notices, committee and gallery content, notifications, login history, and an administrator dashboard. This revision adds a teacher/organizer role and advances event registration with transactional seat reservation, event-overlap checks, and waitlist promotion. Four consented SUS survey submissions produced a mean score of 58.13/100; the facilitator reported successful completion of all five assigned tasks by all four volunteers.

## 1. Introduction

Sports club updates can be scattered across channels, making it harder for students to discover events and for organizers to manage participation. SportSync MU provides one web portal for club content, membership applications, event registration, notices, and administration. It was developed by Team WebWeave for Metropolitan University.

## 2. Problem Statement

Manual, distributed workflows make event discovery and registration status difficult to track. Administrators also need a consistent way to review memberships, publish information, and monitor event participation. The project addresses these needs with a central website and authenticated API.

## 3. Project Objectives

- Provide students with accessible event, notice, committee, and gallery information.
- Support membership applications and administrator approval.
- Give organizers controlled event and registration-management functions.
- Keep registration data consistent under capacity limits and overlapping schedules.
- Document and evaluate the system using reproducible technical and usability methods.

## 4. Proposed System

The browser frontend calls an Express REST API. Express authenticates JWTs, checks role permissions, validates input through Mongoose, and reads or writes MongoDB documents. Cloudinary stores images when configured; local image storage is a development fallback. The application is served as one Node.js service and includes Vercel and Render deployment guidance.

## 5. Features and Modules

Implemented modules include student signup, membership approval, login, profile updates, notifications, event CRUD, event registration, committee CRUD, notice CRUD, gallery CRUD, achievements, admin dashboard, login history, activity logs, and Excel exports. Event registration now reserves Pending/Confirmed seats within event capacity, queues additional eligible students as Waitlisted, rejects overlapping active registrations, and promotes the oldest waiter after cancellation.

## 6. User Roles

| Role | Permissions |
| --- | --- |
| Student (`member`) | Browse public club content and open events; approved members can register and view their registrations; manage their profile and notifications. |
| Teacher/Organizer (`teacher`) | Create events; update/delete only events they created; list and review registrations for their own events. |
| Administrator (`admin`) | Manage memberships, assign account roles, manage all events and registrations, and access administrative content and reporting. |

Public signup always assigns `member`; an incoming role field is ignored. Role assignment requires an authenticated administrator.

## 7. System Architecture and Implementation Details

```text
Browser (public HTML/CSS/JS)
        │ HTTPS / JSON + JWT
        ▼
Express routes → auth/role middleware → controllers/services
        │                                  │
        ├──────── MongoDB + Mongoose ◄─────┘
        └──────── Cloudinary image uploads
```

JWTs are signed with `JWT_SECRET`; passwords are hashed with bcryptjs. Registration operations use Mongoose sessions and MongoDB transactions. A conditional event-document update atomically reserves a seat. The compound `{user,event}` unique index prevents duplicates. For event intervals, overlap is `newStart < existingEnd && existingStart < newEnd`; equal boundaries are allowed. A missing end date is treated as one hour after the event start.

**Illustrative model excerpt (see source for the authoritative schema):**

```js
role: { type: String, enum: ['member', 'teacher', 'admin'], default: 'member' }
confirmedCount: { type: Number, min: 0, default: 0 }
eventRegistrationSchema.index({ user: 1, event: 1 }, { unique: true });
```

Before enabling this release on an existing database, run `npm run migrate:event-capacity` once to initialize event counters from active registrations. Use Atlas or another replica-set/sharded MongoDB topology; standalone MongoDB does not support transactions.

**Deployment configuration excerpt** (from `render.yaml`):

```yaml
services:
  - type: web
    name: sportsync-mu
    runtime: node
    buildCommand: npm ci
    startCommand: npm start
    healthCheckPath: /api/health
```

The full environment-variable list and local/hosted setup steps are in [ENVIRONMENT_AND_DEPLOYMENT.md](ENVIRONMENT_AND_DEPLOYMENT.md). `.env.example` contains placeholders only; real credentials must be configured privately in the hosting dashboard.

## 8. Technology Stack

| Area | Technology in repository |
| --- | --- |
| Frontend | HTML5, CSS3, browser JavaScript |
| Backend | Node.js, Express 4 |
| Data | MongoDB, Mongoose 8 |
| Authentication | JWT, bcryptjs |
| Images | Cloudinary with local development fallback |
| Deployment | Render Blueprint is included. Vercel recognizes the root `server.js` Express app without a `vercel.json`; deployment instructions are included. |
| Testing | Jest, Supertest, in-memory MongoDB replica set for integration tests |

## 9. Database Design and API Documentation

The main collections are User, Event, EventRegistration, Notice, CommitteeMember, GalleryItem, Achievement, Notification, LoginHistory, and ActivityLog. Relationship references, validation rules, indexes, and the legacy Member model are listed in [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md). The OpenAPI 3 specification is [openapi.yaml](openapi.yaml); the importable API request collection is [SportsSync-MU.postman_collection.json](SportsSync-MU.postman_collection.json). Both document event, notice, and registration routes.

Representative requests:

```http
POST /api/events/{eventId}/register
Authorization: Bearer <student JWT>
```

```json
{"registration":{"registrationStatus":"Pending","eventName":"Interdepartment Cup"}}
```

When full, response is `201` with `registrationStatus: "Waitlisted"`. Duplicate and overlap requests return `409`. `PATCH /api/registrations/{id}` accepts `{"registrationStatus":"Confirmed"}` or `{"registrationStatus":"Cancelled"}` for an administrator or owning teacher. Cancellation promotes the oldest waiting registration in the same transaction when one exists.

## 10. Requirements and Testing

Run `npm test` for the Jest/Supertest integration suite; it starts a one-node MongoDB replica set and exercises the API against transactions. Expected scenarios include signup role safety, role checks, teacher event creation, successful and duplicate registration, full-capacity waitlisting, overlap rejection, adjacent schedule acceptance, approval, cancellation, and FIFO promotion.

**Actual results (2026-12-15):** 1 suite passed; 17 cases passed; 0 failed; 0 skipped. Coverage was 54.60% statements, 59.68% lines, 32.74% functions, and 38.37% branches across the complete repository. The integration suite ran against a MongoDB 7.0.14 replica set and includes a concurrent final-seat test and capacity validation. See `TEST_RESULTS.md` for the case list and scope limitation.

## 11. Usability Evaluation

The study kit in [usability-evaluation.md](usability-evaluation.md) contains the five tasks used in the evaluation, the 10-item SUS questionnaire, and the response/recording tables. Four distinct student volunteers submitted consented responses. The facilitator reported that all four volunteers completed all five tasks successfully (20 of 20 participant-task attempts; 100%). Their mean SUS score is **58.13/100** (individual scores: 72.5, 60.0, 62.5, and 37.5; range 37.5–72.5). Two volunteers accidentally selected P01, so the two submissions are labelled P01-A and P01-B by response order; P04 and P05 were selected once each. The SUS result is a small-sample descriptive result and should not be presented as a broad usability claim.

The sample content seeder preserves existing committee records: it identifies members by student ID, creates only missing records, and fills only blank fields on existing records. It does not delete committee members or overwrite their non-empty details. Review any committee corrections against verified information before changing member records.

## 12. Challenges and Future Scope

Key engineering challenges include role authorization, preserving membership approval behavior, preventing race conditions at capacity, waitlist consistency, and requiring transaction-capable MongoDB. Future work could include email notifications, attendance QR codes, richer event filters, and mobile layouts after participant feedback.

## 13. Conclusion

SportSync MU provides a central club portal and administrative workflows. The source revision adds role separation and a more consistent event-registration flow, while the accompanying docs describe the actual models, routes, migration, and evaluation process. Claims about production transactions, test coverage, usability, and live deployment must be made only after completing the checks listed below.

## 14. References

- Express.js documentation, https://expressjs.com/
- Mongoose documentation, https://mongoosejs.com/docs/
- MongoDB transaction documentation, https://www.mongodb.com/docs/manual/core/transactions/
- OpenAPI Specification 3.0, https://spec.openapis.org/oas/v3.0.3
- Brooke, J. (1996). “SUS: A quick and dirty usability scale.” In *Usability Evaluation in Industry*.

## 15. Deployment and evidence checklist

| Evidence | Status / action |
| --- | --- |
| Source excerpts and schemas | Source-linked in this repository; schema detail in `DATABASE_SCHEMA.md`. |
| API requests / responses | OpenAPI and Postman artifacts included; capture actual responses after running against a configured deployment. |
| Automated report / screenshots | Generated report should be attached after `npm test`; no screenshots are fabricated here. |
| Committee data preservation | The content seeder creates missing committee entries and fills blank fields only; it does not delete or overwrite populated committee fields. |
| GitHub repository | [Sharna288/sportsync-mu](https://github.com/Sharna288/sportsync-mu) |
| Live URL | [sportsync-mu.vercel.app](https://sportsync-mu.vercel.app) is listed as the live preview; verify page loading and deployed workflows before claiming they were validated. |
| Original report | No report document was present in the inspected workspace. This is a source-based report draft, not an in-place edit of the unavailable original report file. |
| Participant usability results | Four distinct volunteer SUS submissions and facilitator-reported success on all five tasks are recorded in `usability-evaluation.md`; two volunteers accidentally selected P01 and are labelled P01-A/P01-B. |
