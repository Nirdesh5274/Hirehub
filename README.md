# HireHub – Recruitment & Applicant Tracking

A complete MERN recruitment application with candidate, recruiter, and admin workflows.

## Product workflows

- Candidates can search and filter open roles, save jobs, maintain a profile, apply with a PDF resume, track application stages, and withdraw eligible applications.
- Recruiters can publish and manage jobs, search the hiring pipeline, review candidate profiles and resumes, save private notes and 1-5 ratings, and schedule interviews.
- Administrators can review platform metrics and manage users and job listings.
- Role navigation, job search, profile forms, admin tables, and pipeline stages adapt to mobile screens.

## Local development

```powershell
cd backend
copy .env.example .env
# Set MONGO_URI and JWT_SECRET in .env
npm install
npm run seed
npm run dev

cd ..\frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Demo password: `demo123`.

## Accounts

- Admin: `admin@hirehub.com`
- Recruiter: `recruiter@hirehub.com`
- Candidate: `candidate@hirehub.com`

## MongoDB and Cloudinary

Set `MONGO_URI` in MongoDB Atlas. Cloudinary values are optional: if omitted, PDFs are returned as in-memory data URIs for quick testing. For production persistence, configure all three Cloudinary values.

## Deploy to Vercel

```powershell
npm install -g vercel
vercel login
vercel --prod
```

In the Vercel project settings, set `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Set `VITE_API_URL` only if the API is hosted on a separate domain; the included monorepo configuration can use same-origin `/api` requests by leaving it empty.

GitHub integration: import the repository, keep the root at the HireHub folder, and deploy. The root `vercel.json` builds the Vite frontend and routes `/api/*` to the Express serverless function.
