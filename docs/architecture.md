# TexNexa — Application Architecture (Serverless-First)

> **Stage:** 2 — Architecture & Design Foundation  
> **Status:** Foundation implemented locally; **no Supabase project provisioned or connected yet**.

## 1. Purpose & Separation Boundary

TexNexa is a **standalone, multi-tenant AI-driven textile and apparel manufacturing intelligence platform** (`app.texnexa.com`, illustrative). It is completely isolated from the public TexNexa marketing site (`www.texnexa.com`, illustrative): separate repository, deployment, authentication session, environment configuration, and security boundary.

TexNexa acts as an **intelligence layer** answering eight operational questions:
1. What is happening?
2. Where is it happening?
3. What is deviating from expected performance?
4. Why might it be happening?
5. What evidence supports the observation?
6. What requires investigation?
7. What action should be considered?
8. Did the action improve the outcome?

## 2. System Context Diagram

```mermaid
flowchart TB
    User["Factory Users (7 Roles)"] --> Next["Next.js App Router (Vercel-compatible, Node.js Runtime)"]
    Next --> SupaAuth["Supabase Auth (@supabase/ssr Cookies)"]
    Next --> SupaPG["Supabase PostgreSQL + RLS"]
    Next --> SupaRT["Supabase Realtime (Alerts, Jobs, Notifications)"]
    Next --> EdgeFn["Supabase Edge Functions (Control Plane)"]
    User -- "Signed Upload / Read URLs" --> SupaStore["Supabase Storage (Private Buckets)"]
    EdgeFn --> SupaPG
    EdgeFn --> SupaStore
    EdgeFn -- "Job Record + Dispatch Hook" --> Worker["Independent Media Worker (FFmpeg / FFprobe)"]
    Worker -- "Short-Lived Signed Read/Write" --> SupaStore
    Worker -- "Versioned Request" --> AI["Independent AI / CV Inference Service"]
    Worker -- "HMAC Callback" --> EdgeFn
```

## 3. Architectural Layers

| Layer | Technology | Responsibility | Explicit Non-Goals |
|---|---|---|---|
| **Presentation & Shell** | Next.js App Router, React 19, TypeScript strict, Tailwind CSS v4 | Light-first industrial UI, collapsible 12-module shell, global filter persistence, role-aware navigation, honest provenance badges | No service-role secrets, no direct DB credentials, no browser CV processing |
| **Server / BFF (Next.js)** | Node.js runtime Route Handlers & Server Components | SSR session refresh, safe `/api/health`, server-only env checks, signed-URL orchestration delegation | No deprecated `runtime = 'edge'`, no Prisma, no long-running video processing |
| **Auth & Sessions** | Supabase Auth (`@supabase/ssr`) | Login/logout, PKCE callback, HTTP-only cookie sessions, org/factory claim resolution | Never trusts URL/query `org_id` without RLS & server checks |
| **Primary Database** | Supabase PostgreSQL + SQL Migrations | Canonical multi-tenant schema, process taxonomy, production/quality/machine/AI/alert records, audit trail | No large binary video/image blobs stored in PostgreSQL |
| **Authorisation & Isolation** | PostgreSQL Row Level Security (RLS) | Enforces org-level and factory-level access on every table and `storage.objects` | Never relies solely on frontend route hiding |
| **Control-Plane Functions** | Supabase Edge Functions (Deno) | Upload initialization, upload verification, worker callback ingestion, report export triggers | Never runs FFmpeg, heavy transcoding, or ML inference |
| **Private Media Storage** | Supabase Storage (5 private buckets) | Original videos, inspection images, derived frames, defect evidence crops, exported reports | No public bucket exposure; short-lived signed access only |
| **Realtime Updates** | Supabase Realtime | Live status deltas for `alerts`, `processing_jobs`, `notifications`, `machine_events` | Never replaces transactional reads as source of truth |
| **Async Media Worker** | Provider-independent container/worker | Leases `processing_jobs`, runs FFmpeg/FFprobe frame extraction, uploads derived media, sends HMAC callback | Not coupled to Vercel/Supabase compute limits |
| **AI / CV Inference** | Provider-independent versioned service | Runs validated textile defect/anomaly/RUL models, returns versioned predictions | Never overwrites human `verification_decisions` |

## 4. Core Domain Hierarchy

Every operational record carries its manufacturing context anchor:

`Organisation → Factory → Department → Manufacturing Process → Machine / Production Line → Events & Observations`

The manufacturing process catalogue is **configurable per factory** across 18 extensible textile domains (Raw Material & Fibre Processing through Packaging). Different processes maintain **process-specific metric definitions** (`spinning` ≠ `weaving` ≠ `knitting` ≠ `dyeing` ≠ `garment`).

## 5. Module Map (12 Sidebar Modules + Video Sub-Workspace)

| # | Route | Module | Role Scope (Default) |
|---|---|---|---|
| 1 | `/overview` | Manufacturing Control Tower | All authenticated roles (scoped to assigned factories) |
| 2 | `/manufacturing` | Manufacturing Intelligence | Owner, Plant Head, Quality, Production, Maintenance, Admin |
| 3 | `/quality` | Quality Intelligence | Owner, Plant Head, Quality, Production, Operator/Inspector, Admin |
| 3a | `/quality/video` | Video Intelligence & Inspection Workspace | Owner, Plant Head, Quality, Operator/Inspector, Admin |
| 4 | `/production` | Production Intelligence | Owner, Plant Head, Production, Quality, Admin |
| 5 | `/machines` | Machine Intelligence | Owner, Plant Head, Maintenance, Production, Admin |
| 6 | `/predictive` | Predictive Intelligence *(model-gated)* | Owner, Plant Head, Maintenance, Admin |
| 7 | `/alerts` | Alerts & Investigations | All roles (write actions gated by permission) |
| 8 | `/analytics` | Analytics & Reports | Owner, Plant Head, Quality, Production, Maintenance, Admin |
| 9 | `/data-ai` | Data & AI Management | AI/System Admin (read-restricted for non-admins) |
| 10 | `/integrations` | Integrations | AI/System Admin, Plant Head (read-only status) |
| 11 | `/admin` | Administration | Factory Owner, AI/System Admin |

## 6. Security & Data Trust Guarantees

- **Strict Env Separation:** `SUPABASE_SERVICE_ROLE_KEY`, `WORKER_CALLBACK_HMAC_SECRET`, and `AI_INFERENCE_API_KEY` are strictly server-only (`import 'server-only'`).
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **No Unvalidated AI Claims:** Every observation carries provenance (`live`, `delayed`, `offline`, `demo`, `estimated`, `unavailable`), timestamp, and—for AI outputs—`model_version_id`, confidence, limitations, and separate human verification status.
- **No Prisma / No Custom Persistent Server:** Direct SQL migrations via Supabase CLI and typed Supabase client/adapter layers.
