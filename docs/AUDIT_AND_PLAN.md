# Existing project audit and implementation plan

## Baseline audit (2026-11-06)

This is an Express/Mongoose application with a static HTML/CSS/JavaScript frontend in `public/`. It is not currently a React frontend. The root-level `index.html`, `app.js`, `styles.css`, `admin.*`, and `profile.*` appear to be a second/older frontend copy; the server serves `public/`. No Git metadata, installed `node_modules`, original academic report, or usable test suite was present in the workspace. `tmp/source-review-20260825/lab-details.zip` contains an 18-slide JavaScript/MERN lecture deck, not the SportSync project report.

| Teacher requirement | Existing implementation | Missing / change made |
| --- | --- | --- |
| Three roles and authorization | `User.role` supported `member` and `admin`; `requireAuth` and `requireAdmin`; public registration already ignored submitted `role`; admin membership approval existed. The dashboard and login redirect in `public/admin.js` / `public/app.js` were admin-only. | Add `teacher`, reusable `requireRole`, admin-only role assignment, teacher event creation/own-event management and registration review; expose the existing dashboard’s Events and Registrations views to teachers. |
| Technical documentation | README, `.env.example`, `DEPLOYMENT.md`, Render Blueprint, Mongo setup notes. No API schema or Postman collection. | Add OpenAPI, Postman collection, model/API/config documentation, migration and deployment checklist. |
| Jest/Supertest | No test dependencies, scripts, or test directory. | Add replica-set-backed integration tests and coverage report when dependencies can be installed. |
| Advanced registration | Capacity field and unique `{user,event}` index existed. Registration checked capacity with a non-atomic count, rejected full events, had no overlap validation or transactions. The browser did not show waitlist/capacity status. | Transactional conditional seat reservation, Pending/Waitlisted states, overlap validation, FIFO promotion on cancellation, migration for existing event counters, and capacity/registration-state display in the public and profile views. |
| Usability and evidence | No usability study materials/results. README and deployment docs claim a live URL; no screenshot/test evidence found. | Provide consent/instructions, SUS questionnaire and capture sheets; leave results blank for real participants. Report draft must be based on implementation; no original report file was available to revise in-place. |

## Priority plan and implementation mapping

1. Harden authorization and event registration: `server/models/User.js`, `server/middleware/auth.js`, `server/routes/clubRoutes.js`, `server/routes/adminRoutes.js`, `server/controllers/{admin,club}Controller.js`, `server/models/{Event,EventRegistration}.js`, `server/services/eventRegistration.js`.
2. Make legacy event counters consistent: `scripts/migrateEventCapacity.js` (`npm run migrate:event-capacity`). Run once against the target MongoDB deployment before enabling registration changes. MongoDB must be a replica set or sharded cluster for transactions.
3. Add integration coverage and verify results: `tests/`, `package.json`. A replica-set test database is used so transaction behavior is exercised rather than mocked.
4. Add documentation and evidence materials: `docs/`, README and environment/deployment docs. Do not populate usability results or claim screenshots, participant data, coverage, GitHub or deployment status unless collected/verified.

## Important implementation policies

- Public signup always creates the `member` role with `Pending` membership status; role values in request bodies are ignored.
- Only an authenticated administrator can change account roles via `PATCH /api/admin/users/:id/role`.
- Teachers can manage events they created and review their registrations. Admins can manage all events and registrations.
- Capacity counts `Pending` and `Confirmed` as reserved seats. When no seat is available, eligible registration attempts become `Waitlisted`.
- Waitlist order is oldest `createdAt`, then `_id`; cancellation promotes one next student to `Confirmed` in the same transaction.
- Overlap is half-open (`start < otherEnd && otherStart < end`); adjacent events are allowed. An event with no end date is treated as one hour.
- The unique user/event key also preserves cancelled history, so a student cannot submit a second registration for that same event after cancelling.
- Existing counters need migration. Transaction support must be confirmed on the configured MongoDB topology before deployment.
