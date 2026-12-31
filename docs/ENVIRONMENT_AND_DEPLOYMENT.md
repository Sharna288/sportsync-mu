# Environment, installation, and deployment

## Requirements

- Node.js 20 or newer and npm.
- MongoDB Atlas or a local replica set. Event transactions require a replica set/sharded cluster.
- Cloudinary credentials for persistent image uploads in hosted environments (optional locally).

## Environment variables

Copy `.env.example` to `.env`; never commit `.env`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | Local optional | HTTP port, defaults to 5000. |
| `MONGODB_URI` | Yes | MongoDB connection URI; Atlas cluster database user and Network Access allow-list must permit the application. Atlas supports transactions. |
| `JWT_SECRET` | Yes for auth | Long random private signing key; use a distinct value per environment. |
| `JWT_EXPIRES_IN` | Optional | JWT duration, defaults to `7d`. |
| `CLIENT_URL` | Optional | CORS origin; local default in the example is `http://localhost:5000`. |
| `OPENAI_API_KEY` | Optional | Enables the AI-powered club assistant; without it, the API uses built-in club-guide responses. |
| `OPENAI_MODEL` | Optional | Responses API model name, defaults to the value in `.env.example`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Hosted images | Cloudinary credentials; do not place real values in source control. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional bootstrap | Creates or refreshes the configured initial administrator when server initialization runs. Protect these values and rotate the password after first use. |

## Local installation and execution

```sh
npm ci
copy .env.example .env
# Edit .env with local/Atlas values
npm run migrate:event-capacity
npm run dev
```

Visit `http://localhost:5000`. The capacity migration is a one-time operation for existing event data; it recounts Pending and Confirmed registrations per event. On a new empty database it can be skipped. Do not run simultaneously with active registrations.

Run automated integration tests:

```sh
npm test
```

Jest starts an in-memory MongoDB replica set to exercise transactions. Initial test setup may download a MongoDB binary if not cached. Coverage is written to `coverage/`; use the Jest output as the reported result.

## MongoDB Atlas

Create a database user with the minimum required read/write privileges, configure Network Access for the deployment host, and use the SRV URI from Atlas. Keep the database user password URL-encoded. Transactions require a replica set (Atlas clusters provide this); verify local MongoDB is also started as a replica set before enabling transactional registration.

## Production and Vercel

The project README and deployment notes name `https://sportsync-mu.vercel.app` as a preview; its availability and live workflows still need manual verification. Vercel detects Express apps from a root `server.js` entry, so a `vercel.json` is not required for this project. Configure the repository root and all required environment variables (`MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, Cloudinary values, and bootstrap admin values) in the Vercel project. Vercel serves files in `public/` through its CDN and ignores Express `express.static()`, so verify the public pages and `/api/health`, login, role restrictions, image uploads, and transaction workflows after deploying. Vercel function instances must not depend on local upload disk; configure Cloudinary. See [Vercel's Express deployment guide](https://vercel.com/docs/frameworks/backend/express).

## Render

`render.yaml` defines `npm ci`, `npm start`, `/api/health`, and environment placeholders. Create a Blueprint from the repository, supply MongoDB/Cloudinary/admin settings, then verify the same critical routes and transaction workflows. Configure the production MongoDB allow-list for the hosting environment.

## Deployment verification checklist

1. Run `npm ci` and `npm test` in the deployment commit.
2. Back up the database and run `npm run migrate:event-capacity` once.
3. Confirm transaction support and seat counts against representative events.
4. Confirm signup cannot assign privileged roles and only an administrator can assign teacher/admin.
5. Confirm a teacher can modify only events they created.
6. Test duplicate, full/waitlisted, overlap, cancellation promotion, and parallel requests.
7. Test profile/event/gallery images with Cloudinary configured.
8. Save deployment URL, health response, screenshots, test output, and date as submission evidence.
