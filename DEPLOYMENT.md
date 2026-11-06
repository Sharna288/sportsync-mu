# Public deployment

SportsSync MU is ready to deploy as a single Node.js web service. The included
`render.yaml` is a Render Blueprint and sets the build command, start command,
health check, and the production environment-variable placeholders.

## Current live preview

- Vercel project: https://sportsync-mu.vercel.app
- This URL is listed in the existing project documentation; verify it responds before presenting it as a live deployment.
- If a custom Vercel domain is configured later, update this URL to the custom domain in the docs and in any external project references.

## Event registration release requirements

The transactional registration flow requires MongoDB Atlas or another replica-set/sharded MongoDB deployment. Back up an existing database, deploy the schema/code update, and run `npm run migrate:event-capacity` once before reopening registration. The migration initializes each event's reserved-seat counter from Pending and Confirmed registrations. Review [the environment and deployment guide](docs/ENVIRONMENT_AND_DEPLOYMENT.md) and run `npm test` before sharing the release.

An optional `OPENAI_API_KEY` enables the club assistant's Responses API mode. Without it the built-in club guide remains available.

## Render

1. Create a GitHub repository and push this project to it.
2. In Render, choose **New → Blueprint** and select the GitHub repository.
3. Enter the following values when prompted:
   - `MONGODB_URI`: the MongoDB Atlas connection string.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
     `CLOUDINARY_API_SECRET`: the Cloudinary image-storage credentials.
   - `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`: the initial
     administrator account values.
4. Deploy. Render will provide the public `https://…onrender.com` URL.
5. The application automatically creates the initial administrator on its
   first database connection. Run `npm run seed:content` in the Render shell
   only if sample data is wanted.

Cloudinary is strongly recommended for production. The local image fallback is
for development only because cloud-host disks are not permanent storage.

## Vercel (free)

This project is also ready for Vercel. The public pages now live in `public/`,
which Vercel serves automatically, and `server.js` exports the Express app for
Vercel's Express detection.

1. Push the project to GitHub.
2. Visit [vercel.com/new](https://vercel.com/new), sign in with GitHub, and
   import the repository. Do not set a custom build command.
3. Before deploying, open **Settings → Environment Variables** and add these
   for the **Production** environment:
   - `MONGODB_URI`
   - `JWT_SECRET` (a long, private random value)
   - `JWT_EXPIRES_IN` (`7d`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
     `CLOUDINARY_API_SECRET`
   - `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`
4. Deploy. The application automatically creates the initial administrator
   during its first database connection.
5. After the Vercel project is live, update the public URL in this document and in the project README if the assigned domain differs from the default preview link.

Use Cloudinary on Vercel. Vercel Functions do not keep uploaded files on a
permanent disk.

## Before sharing the URL

- Create and approve a test member account.
- Confirm that event registration appears in the admin dashboard.
- Change the default administrator password.
- Add real events, notices, committee members, achievements, and gallery photos.
