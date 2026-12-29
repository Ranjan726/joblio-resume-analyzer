# ResuMate AI — Intelligent Resume Analyzer

**Tagline:** *Your resume. Smarter. Stronger. Career-ready.*

ResuMate AI helps students, freshers, and professionals evaluate resumes with indicative ATS compatibility scoring, missing skills detection, prioritized edits, interactive action-plan checklists, and job description matching.

## Architecture

This app runs as a full-stack **React + TypeScript + Tailwind CSS + Express (`server.ts`)** application powered by:

- **Gemini API** (`@google/genai` Interactions API) on the server for structured JSON resume analysis and job-description matching, validated with **Zod**.
- **Cloud SQL (PostgreSQL)** with **Drizzle ORM** for storing user profiles, parsed resumes, analysis history, action-plan checklists, and job match reports.
- **Google Sign-In (Firebase Auth)** with server-side ID token verification (`firebase-admin`) so every API route and database record is strictly scoped to the signed-in user.
- **Server-side Document Parsing** using `pdf-parse` (PDF) and `mammoth` (DOCX), plus plain-text (TXT) uploads up to 5 MB.

## Key Routes & Views

- `/` — Landing page with interactive dashboard preview, features, how it works, pricing, and footer.
- `/sample` — Interactive illustrative sample report (ATS Report & Job Match) viewable before signing in.
- `/login` & `/signup` — Split-screen Google authentication view.
- `/dashboard` — KPI overview, recent analyses table, and honest empty states.
- `/analyze` — Drag-and-drop PDF/DOCX/TXT upload with validation and progress stages.
- `/resumes` — Saved resumes library, re-analyze workflow, delete confirmation, and side-by-side analysis comparison.
- `/job-match` — Job description comparison highlighting matching vs. missing skills and keywords.
- `/history` — Chronological log of audits and job matches with safe CSV export.
- `/settings` — Profile and default target role preferences.

## Running Locally

1. Install dependencies: `npm install`
2. Ensure `.env` defines `GEMINI_API_KEY` and `SQL_*` database credentials, and `firebase-applet-config.json` is present.
3. Push database schema: `npx drizzle-kit push --config=src/db/drizzle.config.ts --force`
4. Run unit tests: `npx tsx --test src/lib/resumeUtils.test.ts`
5. Start the server: `npm run dev`
