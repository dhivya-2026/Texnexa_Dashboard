# ADR-002: Serverless-First Next.js App Router + Supabase Architecture

- **Status:** Accepted (supersedes earlier Prisma/custom-backend proposal)
- **Date:** 2026-12-31

## Context
The platform requires enterprise multi-tenancy, relational integrity, authentication, private media storage, realtime operational updates, low operational overhead, and compatibility with Vercel deployment. Running a custom always-on API server or introducing Prisma adds redundant runtime and migration complexity for the core CRUD, auth, and storage control plane.

## Decision
Adopt a **serverless-first architecture** with:
- **Frontend & BFF:** Next.js App Router, React, TypeScript (strict mode), Tailwind CSS, deployed on Node.js runtime (no deprecated Edge runtime exports).
- **Primary Backend Platform:** **Supabase**
  - **PostgreSQL** as primary relational database, managed exclusively via **Supabase CLI & SQL migrations** (`supabase/migrations/`).
  - **Supabase Auth** (`@supabase/ssr`) for authentication and cookie-backed sessions.
  - **PostgreSQL Row Level Security (RLS)** for database-enforced tenant isolation.
  - **Supabase Edge Functions** (`supabase/functions/`) for lightweight server-side operations (upload initialization, upload completion, worker webhook ingestion, report export orchestration).
  - **Supabase Storage** for private original videos, images, extracted frames, evidence crops, and reports.
  - **Supabase Realtime** for operational alert, notification, machine-event, and processing-job status updates.
- **Validation:** `zod` for request, response, environment, and payload contract validation.
- **Explicit Exclusions:** No Prisma. No always-running custom backend server for control-plane CRUD.

## Consequences
- **Positive:** Single cohesive SQL migration truth, database-level authorization, built-in signed storage & realtime, minimal ops footprint, Vercel-ready deployment.
- **Negative:** Heavy/long-running media and ML workloads cannot run in Edge Functions or standard serverless handlers and must be offloaded (see ADR-004). Local full-stack execution requires either Supabase CLI (Docker) or a linked dev project in Stage 5.
