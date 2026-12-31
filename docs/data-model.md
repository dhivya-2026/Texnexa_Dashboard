# TexNexa — Supabase PostgreSQL Data Model & Migration Strategy

## 1. Design Principles

- **Managed strictly via SQL migrations** in `supabase/migrations/` (no Prisma, no schema drift via ad-hoc dashboard edits).
- **UUID primary keys** via `gen_random_uuid()` (built-in `pgcrypto`).
- **Consistent UTC timestamps** (`timestamptz`) on every table; factory-local `timezone` stored on `factories` for shift & daily aggregation boundaries.
- **Explicit tenant anchors** (`organisation_id`, and `factory_id` where factory-scoped) denormalized deliberately on operational tables so RLS predicates stay index-backed and avoid expensive multi-hop joins.
- **Audit columns** (`created_at`, `updated_at`, `created_by`) maintained with reusable `private.set_updated_at()` triggers.
- **Strict AI vs Human separation:** `ai_detections` and `predictive_assessments` are immutable inference outputs; `verification_decisions` records human confirmation/rejection/reclassification.
- **Data provenance everywhere:** operational records include `data_status` (`live`, `delayed`, `offline`, `demo`, `estimated`, `unavailable`).

## 2. Migration Sequence

| Migration | File | Contents |
|---|---|---|
| `001` | `20261231000001_extensions_and_types.sql` | `private` schema, `pgcrypto`, `updated_at` trigger, enums (`app_role`, `data_status`, `alert_severity`, `alert_status`, `job_status`, `job_type`, `media_kind`, `verification_status`, `model_status`, `integration_status`, `machine_status`, `shift_code`). |
| `002` | `20261231000002_tenancy_and_hierarchy.sql` | `organisations`, `factories`, `departments`, `process_catalog` (configurable 18 textile domains), `manufacturing_processes`, `production_lines`, `machines`, `user_profiles`, `organisation_memberships`, `factory_memberships`, `role_permissions`, `audit_logs`. |
| `003` | `20261231000003_operations_quality_video_ai.sql` | `production_records`, `sensor_observations`, `machine_events`, `maintenance_records`, `defect_catalog`, `model_registry`, `model_versions`, `datasets`, `inspection_sessions`, `media_assets`, `processing_jobs`, `extracted_frames`, `ai_detections`, `verification_decisions`, `predictive_assessments`, `alerts`, `alert_comments`, `alert_evidence`, `corrective_actions`, `integrations`, `notifications`. |
| `004` | `20261231000004_rls_policies.sql` | Non-recursive `private.*` RLS helper functions, RLS enabled on every table, fine-grained org/factory/role policies, append-only audit guard, service-role-only job/inference write boundaries. |
| `005` | `20261231000005_storage_and_realtime.sql` | 5 private Supabase Storage buckets, tenant-prefixed path policies on `storage.objects`, and `supabase_realtime` publication enrollment for operational tables. |

## 3. Core Entity Relationship Summary

```mermaid
erDiagram
    organisations ||--o{ factories : owns
    factories ||--o{ departments : contains
    departments ||--o{ manufacturing_processes : runs
    process_catalog ||--o{ manufacturing_processes : configures
    manufacturing_processes ||--o{ production_lines : organizes
    manufacturing_processes ||--o{ machines : assigns
    production_lines ||--o{ machines : groups

    organisations ||--o{ organisation_memberships : scopes
    factories ||--o{ factory_memberships : scopes

    factories ||--o{ inspection_sessions : conducts
    inspection_sessions ||--o{ media_assets : captures
    media_assets ||--o{ processing_jobs : schedules
    media_assets ||--o{ extracted_frames : produces
    extracted_frames ||--o{ ai_detections : yields
    model_versions ||--o{ ai_detections : infers
    ai_detections ||--o{ verification_decisions : reviewed_by

    machines ||--o{ sensor_observations : emits
    machines ||--o{ machine_events : logs
    machines ||--o{ maintenance_records : tracks
    machines ||--o{ predictive_assessments : evaluated_by

    factories ||--o{ alerts : raises
    alerts ||--o{ alert_comments : discusses
    alerts ||--o{ alert_evidence : attaches
    alerts ||--o{ corrective_actions : resolves
```

## 4. Rollout & Verification Strategy (Stage 5)

When a Supabase project or local Docker Supabase CLI stack is configured:
1. Run `supabase start` (local) or `supabase link` (dev staging project).
2. Execute `supabase db reset` locally to verify clean forward application of `001`→`005` + `seed.sql`.
3. Generate strict database TypeScript definitions with `supabase gen types typescript --local > src/types/database.types.ts`.
4. Run automated pgTAP / negative cross-tenant RLS test suite verifying Org A users cannot read, update, delete, or sign storage URLs for Org B or unauthorized factories.
5. **Production rule:** Never run destructive migrations without backup, review, and explicit user approval.
