# TexNexa — Authentication & Session Integration Architecture

## 1. Provider & Client Boundaries

Authentication uses **Supabase Auth** via `@supabase/ssr` with HTTP-only cookie sessions compatible with Next.js App Router and Vercel Node.js runtime.

| Client File | Runtime Context | Key Used | Purpose |
|---|---|---|---|
| `src/lib/supabase/client.ts` | Browser (`'use client'`) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Login/logout UI, Realtime subscriptions, user-scoped RLS queries |
| `src/lib/supabase/server.ts` | Server Components, Route Handlers, Server Actions | `NEXT_PUBLIC_SUPABASE_ANON_KEY` + Request cookies | Authenticated SSR reads respecting RLS |
| `src/lib/supabase/proxy-session.ts` | Next.js `proxy.ts` (session refresh layer) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` + Cookie bridge | Refreshes expiring auth tokens, enforces redirects when Supabase is configured |
| `src/lib/supabase/admin.ts` | **Server-only** (`import 'server-only'`) | `SUPABASE_SERVICE_ROLE_KEY` | Strictly isolated for trusted admin/maintenance tasks (never imported in client code) |

## 2. Authentication Verification Flow

1. **Always call `supabase.auth.getUser()`** on the server — never trust `getSession()` alone for authorization decisions, because `getSession()` reads unverified cookie data while `getUser()` re-validates the JWT against Supabase Auth.
2. **Route protection:**
   - When Supabase env vars **are configured**: unauthenticated visitors hitting `/(workspace)/*` are redirected to `/login?next=<safe_relative_path>`.
   - When Supabase env vars **are NOT configured** (Stage 2 foundation mode): the app clearly marks connectivity as `Unavailable — Supabase not configured` so the application shell and design system can be inspected locally without fabricating a fake logged-in session or crashing.
3. **PKCE callback (`/auth/callback`):** Exchanges `code` for session cookies and validates the `next` redirect strictly as a same-origin relative path (blocking open-redirect attacks like `//evil.com`).
4. **Password handling:** Delegated entirely to Supabase Auth (no custom password tables or client-side hashing). Recommend MFA enforcement for `factory_owner` and `ai_system_admin` in Stage 5.

## 3. Authorisation Resolution

- **UI visibility:** `src/lib/rbac.ts` defines the canonical 7-role permission matrix used to filter sidebar navigation items and disable unauthorized UI actions.
- **Database authority:** PostgreSQL RLS (`004_rls_policies.sql`) validates `organisation_memberships` and `factory_memberships` on every query.
- **Admin bootstrap (Stage 5):** First `organisation` + `factory_owner` membership is created via an explicit CLI/service-role bootstrap script — never via an unauthenticated public signup endpoint.

## 4. Production Security Checklist (Stage 5+)

- Enable email confirmation and configure custom SMTP domain.
- Set strict redirect URL allowlist (`https://app.texnexa.com/auth/callback` only).
- Enable MFA / TOTP for privileged roles.
- Rotate `SUPABASE_SERVICE_ROLE_KEY` and `WORKER_CALLBACK_HMAC_SECRET` via managed secrets vault (never committed).
- Write automated auth/RBAC tests verifying every role boundary and open-redirect rejection.
