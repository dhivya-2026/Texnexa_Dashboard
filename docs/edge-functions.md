# TexNexa — Supabase Edge Functions Organisation

Edge Functions handle **lightweight, authenticated control-plane operations** only. Heavy media extraction, FFmpeg, and ML inference **never** execute inside Edge Functions.

## Directory Layout (`supabase/functions/`)

```text
supabase/functions/
├── README.md
├── _shared/
│   ├── auth.ts          # JWT extraction, user verification, HMAC webhook verification
│   ├── cors.ts          # Strict origin allowlist helper
│   ├── env.ts           # Typed Deno env loader
│   ├── errors.ts        # Uniform JSON error envelope (no stack leaks)
│   └── schemas.ts       # Input validation helpers
├── media-upload-init/
│   └── index.ts         # Auth + RBAC + metadata validation -> pending media_asset + signed upload URL
├── media-upload-complete/
│   └── index.ts         # Verify object in private bucket -> mark uploaded + enqueue processing_job
├── worker-callback/
│   └── index.ts         # HMAC-verified callback from FFmpeg/CV workers -> frames + ai_detections + job state
└── inspection-report-export/
    └── index.ts         # Orchestrate private report export artifact & signed read URL
```

## Security Standards

1. **CORS:** Restrict `Access-Control-Allow-Origin` to the configured `DASHBOARD_ORIGIN` (no wildcard `*` in production).
2. **JWT Verification:** User-facing functions validate the caller's Bearer JWT via Supabase Auth and perform database queries with the **caller's JWT** so PostgreSQL RLS remains active.
3. **Service Role Scope:** Only `worker-callback` (after strict HMAC verification) and tightly scoped internal operations (e.g., minting signed upload URLs after RLS passes) instantiate a service-role client.
4. **Structured Error Envelopes:** Every failure returns `{ error: { code, message, requestId } }` — never raw SQL errors or secrets.
5. **Runtime Status:** All four functions in Stage 2 are **documented architecture scaffolds** awaiting a linked Supabase project in Stage 5.
