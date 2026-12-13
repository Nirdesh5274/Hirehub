# HireHub Project Plan
**Execution Mode**: auto

**Status:** In Progress  
**Created:** 2026-12-12  
**Mode:** Guided

## 1. Executive Summary

HireHub is a role-based recruitment and applicant tracking platform for Admin, Recruiter, and Candidate users. The React.js + Vite + Tailwind SPA provides job discovery, application tracking, candidate management, recruiter Kanban workflows, interview coordination, and five-second notification polling. A Node.js + Express.js + Mongoose REST API owns JWT/bcrypt authentication, role authorization, MongoDB persistence, resume upload handling, and notification delivery.

The implementation is a monorepo optimized for Vercel: the frontend is deployed as a Vite static application, while the Express API is exported through `/backend/api/index.js` and routed under `/api/*` by `vercel.json`. MongoDB Atlas is the persistent database, Cloudinary stores PDF resumes with a base64/data-URI fallback for quick testing, and WebSockets are avoided in favor of reliable notification polling.

## 2. Goals & Requirements

- Support candidate registration/login, profile management, advanced job search/filtering, resume upload, application submission, and application tracking.
- Support recruiters with job CRUD, candidate management, application review/rating/notes, recruiter Kanban stage transitions, and interview scheduling.
- Support admins with role/status management, job oversight, platform statistics, and operational controls.
- Secure all application features with JWT/bcrypt authentication and role-based authorization for Admin, Recruiter, and Candidate roles.
- Persist application data in MongoDB Atlas and PDF resumes in Cloudinary.
- Provide five-second notification polling with persisted unread state for reliable Vercel serverless delivery.
- Deliver a responsive, accessible Tailwind CSS React SPA and Express API with test coverage and operational readiness.

## 3. Architecture Overview

```text
React SPA (Vite + Tailwind)
  -> Axios REST client
  -> Express REST API (/api/*)
     -> Middleware: JWT auth, role guards, validation, multer memoryStorage
     -> Services: auth, jobs, applications, interviews, notifications, resumes
     -> Mongoose -> MongoDB Atlas
     -> Cloudinary SDK -> PDF resume hosting
     -> Polling client -> /api/notifications every 5 seconds

Vercel
  -> /frontend build for SPA routes
  -> /backend/api/index.js Express serverless export
  -> vercel.json routes /api/* to the backend
```

### Service Boundaries
- `frontend`: role-aware pages, shared API client, auth state, advanced filtering, Kanban interactions, and notification polling.
- `backend`: Express routes/controllers/services, Mongoose models, middleware, multer memory upload handling, Cloudinary integration, and notification delivery.
- `packages/shared` is optional; API contracts and role definitions may be kept in shared TypeScript definitions if scaffolded.
- REST responses remain authoritative. Notification polling is the only real-time mechanism; WebSockets are not used.

### Technology Choices
- Frontend: React.js, Vite, Tailwind CSS, React Router, `@hello-pangea/dnd`, `lucide-react`, Axios.
- Backend: Node.js, Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `multer`, Cloudinary SDK.
- Database: MongoDB Atlas.
- Resume storage: Cloudinary SDK, with clean base64/data-URI fallback if Cloudinary credentials are absent.
- Deployment: Vercel monorepo with `/frontend` and `/backend/api/index.js`.

## 4. Services

| Service | Technology | Responsibility |
|---|---|---|
| `frontend` | React, Vite, Tailwind CSS | Candidate/recruiter/admin SPA, protected routes, advanced search, Kanban, uploads, interviews, notifications |
| `backend` | Node.js, Express, Mongoose | Auth, role authorization, REST API, MongoDB repositories, resume providers, notification delivery |
| `database` | MongoDB Atlas | Users, jobs, applications, candidates, interviews, notifications, and indexes |
| `resume-storage` | Cloudinary | Secure upload/download/validation and resume metadata |

## 5. Data Model & Storage

| Entity | Primary fields | Relationships/indexes |
|---|---|---|
| User | name, email, passwordHash, role, status, profile, timestamps | Unique normalized email; role/status and createdAt indexes |
| Job | title, department, location, employmentType, experienceLevel, skills[], description, salaryRange, status, recruiterId, timestamps | Text search; status/location/department; recruiterId/updatedAt indexes |
| Application | candidateId, jobId, stage, source, resumeId, rating, notes[], appliedAt, timestamps | Unique candidateId/jobId; candidateId/appliedAt; jobId/stage/updatedAt indexes |
| Interview | applicationId, candidateId, recruiterId, type, scheduledAt, duration, meetingUrl, status, feedback[] | applicationId/scheduledAt; recruiterId/scheduledAt; candidateId/scheduledAt indexes |
| CandidateProfile | candidateId, headline, location, skills[], experience[], education[], preferredRoles | Unique candidateId; skills/text search |
| Notification | recipientId, type, title, message, link, readAt, createdAt | recipientId/readAt/createdAt index |
| Resume | candidateId, provider, providerFileId, fileName, mimeType, sizeBytes, checksum, uploadedAt | candidateId/uploadedAt; unique provider/providerFileId |

MongoDB stores domain records and operational indexes. Cloudinary stores resumes and profile documents. The resume provider interface exposes upload, authorized download resolution, and delete operations. API routes authorize resume access against the owner and assigned recruiter/admin context.

## 6. Design System & UI

**Component Library**: Tailwind CSS
**Style Direction:** Professional, focused, compact recruiting workspace with calm blue brand, strong hierarchy, restrained elevation, and clear status semantics.

## 7. API Surface

| Area | Endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login` |
| Users | `GET /api/users/me`, `GET /api/users` (admin), `DELETE /api/users/:id` (admin) |
| Jobs | `GET /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs`, `PUT /api/jobs/:id`, `PATCH /api/jobs/:id/close`, `DELETE /api/jobs/:id` (admin) |
| Applications | `POST /api/applications/:jobId`, `GET /api/applications/mine`, `GET /api/applications/job/:jobId`, `PATCH /api/applications/:id/stage` |
| Interviews | Interview date, time, and meeting link are persisted with the application or a dedicated interview document |
| Resumes | PDF is uploaded in the application request through `multer.memoryStorage()` and stored through Cloudinary or the testing fallback |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` |
| Admin | `GET /api/admin/metrics` |

Job search supports keyword, location, `jobType`, and `minSalary` query parameters. Application stage transitions support the five Kanban stages: Applied, Screening, Interview, Offer, and Rejected.

## 8. Security & Authorization

- Hash passwords with `bcryptjs` before MongoDB persistence and never log raw passwords.
- Sign short-lived JWT access tokens with `jsonwebtoken`, verify protected routes with `protect`, and enforce `admin`, `recruiter`, and `candidate` roles with `authorizeRoles`.
- Candidate routes are candidate-scoped; recruiter job/application routes are recruiter-scoped; admin routes require the admin role.
- Validate JSON, IDs, multipart PDF uploads, MIME types, and file size limits.
- Store resumes outside local disk using Cloudinary or a base64/data-URI fallback; never leave uploaded files in `uploads/`.
- Configure CORS, Helmet headers, authentication and upload rate limits, payload limits, and structured error logging.
- Keep MongoDB, JWT, and Cloudinary credentials in Vercel environment variables and out of source control.

## 9. Deployment & Operations

- Deploy the Vite React app from `/frontend` and the Express API from `/backend/api/index.js` on Vercel.
- Use `vercel.json` to route `/api/*` to the Express handler and serve frontend routes through the Vite build.
- Export `app` from `backend/server.js` and optionally load it in `backend/api/index.js` for serverless execution.
- Connect to MongoDB Atlas using a cached Mongoose connection, serverless-safe options, pool/timeout settings, and environment validation.
- Use `multer.memoryStorage()` and Cloudinary for PDF uploads; retain a clean data-URI fallback when Cloudinary environment variables are omitted.
- Poll `/api/notifications` every five seconds for unread badge and dropdown updates; never rely on WebSockets or local server state.
- Provide `/backend/.env.example` and `/frontend/.env.example`, with a seed script that creates demo Admin, Recruiter, and Candidate users and sample jobs.

## 10. Implementation Sequence

1. Create `/frontend` Vite/React/Tailwind app and `/backend` Express/Mongoose API with workspace scripts and environment examples.
2. Configure MongoDB Atlas and Mongoose connection caching, users/jobs/applications/interviews/notifications models, indexes, validation, and demo seed data.
3. Implement `bcryptjs` registration/login, JWT `protect` middleware, role authorization, Quick Demo Login, and protected SPA routes.
4. Implement recruiter job CRUD and close actions plus candidate keyword/location/jobType/minSalary search and filtering.
5. Implement PDF resume upload with `multer.memoryStorage()`, Cloudinary upload or base64 fallback, duplicate prevention, and candidate application timeline.
6. Implement recruiter Kanban drag-and-drop with optimistic updates and server stage transitions across Applied, Screening, Interview, Offer, and Rejected.
7. Implement Interview Scheduler modal, persisted date/time/meeting link, stage transition notifications, and candidate schedule display.
8. Implement five-second notification polling, unread badge, dropdown, mark-read actions, application notifications, and stage-change notifications.
9. Implement Tailwind responsive role dashboards, loading/empty/error states, lucide icons, and accessible controls.
10. Implement admin metrics and user/job moderation endpoints and UI.
11. Add unit, integration, frontend, E2E, security, and upload tests; run lint, type/build, and API smoke checks.
12. Configure `backend/vercel.json` or root `vercel.json`, `/backend/api/index.js`, SPA routing, environment variables, Preview/Production deployments, and production smoke tests.
