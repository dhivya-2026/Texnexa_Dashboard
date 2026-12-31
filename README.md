# TexNexa Dashboard Application

Standalone, serverless-first AI-driven **Textile & Apparel Manufacturing Intelligence Platform** built with **Next.js App Router**, **React**, **TypeScript (strict mode)**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL + RLS + Auth + Edge Functions + private Storage + Realtime).

> Completely isolated from the public TexNexa marketing site (`www.texnexa.com`, illustrative). Intended standalone deployment target: `app.texnexa.com` (illustrative).

## Current Stage

**Stage 2 — Architecture & Design Foundation** *(completed locally; no Supabase project provisioned or connected yet).*

See [docs/implementation-status.md](docs/implementation-status.md) for the exact breakdown of completed, scaffolded, planned, and blocked items.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without `.env.local` configured, the application runs cleanly in honest **Unconfigured / Offline** mode so the design system, 12-module shell, role visibility preview, and global filters can be inspected without fake credentials or fabricated telemetry.

## Validation Commands

```bash
npm run typecheck
npm run lint
npm run build
```

## Key Documentation

- [Architecture Overview](docs/architecture.md)
- [Data Model & Migration Strategy](docs/data-model.md)
- [RLS Policy Architecture](docs/rls-architecture.md)
- [Authentication Integration](docs/auth-architecture.md)
- [Storage, Edge Functions & Async Workers](docs/storage-and-worker-architecture.md)
- [Edge Function Organisation](docs/edge-functions.md)
- [API & Worker Contracts](docs/api-contracts.md)
- [Implementation Status Matrix](docs/implementation-status.md)
- [Architecture Decision Records (`docs/adr/`)](docs/adr/)

## Supabase & Worker Layout

- `supabase/migrations/20261231000001..005_*.sql` — Relational schema, hierarchy, RLS policies, private storage buckets, and Realtime enrollment (**no Prisma**).
- `supabase/seed.sql` — Configurable 18-domain textile manufacturing taxonomy.
- `supabase/functions/` — Lightweight Deno control-plane scaffolds (`media-upload-init`, `media-upload-complete`, `worker-callback`, `inspection-report-export`).
- `workers/README.md` — Provider-independent async FFmpeg & CV worker specification.
