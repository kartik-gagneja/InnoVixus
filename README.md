# InnoVixus corporate website

A JavaScript MERN application with a responsive React website, Express REST API, MongoDB content models, and a protected role-aware admin CMS.

## Requirements

- Node.js 20+
- MongoDB 6+ (local or hosted)

## Setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and a unique `JWT_SECRET` (at least 32 characters). Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` before seeding.
2. Install packages: `npm install`
3. Create the initial admin: `npm run seed`
4. Start the frontend and API: `npm run dev`
5. Open `http://localhost:5173`; the API listens on `http://localhost:5000`.

The seeded demo account uses the values in your local `.env`; there are no hard-coded demo credentials. Never use example credentials in production.

Run the API integration tests with `npm test` and create the production frontend bundle with `npm run build`.

## Environment

`MONGODB_URI`, `JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are required for database setup and admin seeding. `PORT`, `CLIENT_ORIGIN`, `JWT_EXPIRES_IN`, and `COOKIE_SECURE` control the API/session. `VITE_API_BASE` points a separately hosted frontend to the API. `VITE_CONTACT_EMAIL` and `VITE_WHATSAPP_PHONE` control contact details, and `VITE_SITE_URL` sets the canonical URL used in the sitemap. `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, and optionally `NOTIFICATION_EMAIL` enable inquiry notification email; without SMTP, submissions are still saved and visible in the admin.

## Structure

- `frontend/public/` — Static brand assets and search-engine files.
- `frontend/src/components/` — Shared React layout, forms and reusable UI.
- `frontend/src/pages/` — Public and admin route screens.
- `frontend/src/api.js` — Browser API client and SEO metadata helper.
- `frontend/src/styles.css` — Shared responsive design system and animations.
- `backend/src/routes/` — Public, authentication and role-aware admin HTTP endpoints.
- `backend/src/middleware/` — Authentication, authorization and error handling.
- `backend/src/database/models/` — Mongoose content and application data models.
- `backend/src/database/connection.js` — MongoDB connection lifecycle.
- `backend/src/database/seed.js` — Initial admin and published/draft seed data.
- `backend/src/lib/` — Environment, validation, email and upload configuration.

## Admin roles

- `admin`: full content and operational access.
- `editor`: website content and publishing.
- `recruiter`: careers and candidate applications.
- `support`: inquiries and quote requests.

Create the initial `admin` via the seed script. Additional accounts/roles should be provisioned by an administrator; public registration is disabled.

## API overview

- `GET /api/health`
- `GET /api/public/:resource` and `GET /api/public/pages/:slug`
- `POST /api/public/inquiries`, `POST /api/public/applications`, `POST /api/public/subscribers`
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/password`
- `GET /api/admin/dashboard`
- `GET|POST|PATCH|DELETE /api/admin/content/:resource`
- `GET|PATCH|DELETE /api/admin/inquiries`
- `GET|PATCH|DELETE /api/admin/applications`
- `POST /api/admin/uploads` and `GET /api/admin/applications/:id/resume`

Public content only includes published records. Admin endpoints require an authenticated session and the role appropriate to the resource.

## Editing website content

The homepage hero reads its title and description (or summary) from the published `home` page. The About page uses the published `about` page, including its mission and vision. Published records in **Admin → Services** override the built-in starter catalog; edit their summary, description, included deliverables, and outcome. When no services are published, the starter catalog remains visible. Drafts and archived CMS records are not shown publicly. Clearing an optional field while editing removes its saved value.

## Project assumptions and scope

The brand name is a replaceable working name. Copy is intentionally generic and avoids fabricated client logos, testimonials, project results and company statistics. The requested technology capabilities are seeded as published content; sample services, tool names, industries and FAQs remain editable drafts, so publish other information only after verification. Uploads are stored locally under `backend/uploads` and are excluded from source control. Optional booking, AI/live chat, project estimator, multilingual support, external analytics and CRM are future scope. Email notifications are optional and require SMTP configuration.

Before production, provide approved brand assets and company details, configure HTTPS and secure cookies, choose private durable media storage, set up backups and email delivery, and complete security/privacy and browser/device testing.

## Deploying the full app on Render

Create one Render Web Service from this repository so the React site and Express API share the same origin. Use the repository root as the service root, `npm install --include=dev && npm run build` as the build command, and `npm run start -w backend` as the start command. Set `MONGODB_URI`, `JWT_SECRET`, and `COOKIE_SECURE=true` in the service environment. Set `NODE_ENV=production`; after the first deploy, set `CLIENT_ORIGIN` to the Render service URL. Before deploying, seed the Atlas database once from the project root: put `MONGODB_URI`, `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` in the local `.env` file, then run `npm run seed`. `UPLOADS_DIR` can point at a mounted persistent disk; without one, uploaded media and resumes on a free instance are temporary and can be lost when Render restarts or redeploys the service.

### Render plus Vercel

- Render: deploy the repository as a Node web service. Use `npm install --include=dev && npm run build` as the build command and `npm start` as the start command. The build creates `frontend/dist`, and the Express server serves it with the API.
- Vercel: deploy the `frontend` directory as a Vite project. Set `VITE_API_BASE=https://<your-render-service>.onrender.com`, `VITE_SITE_URL=https://<your-vercel-domain>`, and optional contact variables in Vercel. Do not commit a frontend `.env`.
- Set Render `CLIENT_ORIGIN` to the exact Vercel domain, or use a comma-separated list for preview and production domains.
- Set Render `COOKIE_SECURE=true`. Cross-site Vercel/Render authentication requires `SameSite=None; Secure` cookies.
- Seed MongoDB from a trusted local machine or an approved one-time job. Never put a real `ADMIN_PASSWORD`, database password, JWT secret, or SMTP password in source-controlled files.
