# TexNexa — Row Level Security (RLS) Policy Architecture

## 1. Core Security Principle

> **Database-enforced tenant isolation is mandatory.** Frontend route guards and hidden sidebar links are UX conveniences only. Every query executing with a user's JWT must pass PostgreSQL RLS predicates.

## 2. Helper Function Design (`private` Schema)

Helper functions live in `private` (not exposed via PostgREST API) and use:
- `SECURITY DEFINER` with `SET search_path = ''` (prevents privilege escalation via search-path injection).
- `STABLE` marker so PostgreSQL caches evaluation within a single query.
- Explicit `(SELECT auth.uid())` initPlan wrapping inside policies for optimal query performance.

| Helper | Purpose |
|---|---|
| `private.current_org_ids()` | Returns `organisation_id` values where `(SELECT auth.uid())` has an active `organisation_memberships` OR `factory_memberships` row. |
| `private.is_org_admin(p_org_id)` | True if caller holds active `factory_owner` or `ai_system_admin` role in `p_org_id`. |
| `private.has_org_role(p_org_id, p_roles[])` | True if caller holds any active role in `p_roles` at org level in `p_org_id`. |
| `private.has_factory_access(p_org_id, p_factory_id)` | True if caller is org admin (`factory_owner` / `ai_system_admin`) in `p_org_id`, OR holds an active `factory_memberships` row for `(p_org_id, p_factory_id)`. |
| `private.has_factory_role(p_org_id, p_factory_id, p_roles[])` | Checks org admin override OR matching active role inside `p_factory_id`. |
| `private.can_access_storage_path(p_name)` | Parses `{org_id}/{factory_id}/...` prefix via regex UUID check and verifies `private.has_factory_access(...)`. |

## 3. Role-to-Access Matrix (Summary)

| Resource Group | `factory_owner` | `plant_head` | `quality_manager` | `production_manager` | `maintenance_engineer` | `ai_system_admin` | `operator_inspector` |
|---|---|---|---|---|---|---|---|
| Organisation / Factory config | R/W (org) | R (assigned) | R (assigned) | R (assigned) | R (assigned) | R/W (org) | R (assigned) |
| Production records | R (org) | R/W (factory) | R (factory) | R/W (factory) | R (factory) | R (org) | — |
| Sensor / Machine / Maintenance | R (org) | R/W (factory) | R (factory) | R (factory) | R/W (factory) | R (org) | — |
| Inspections / Media Assets | R (org) | R/W (factory) | R/W (factory) | R (factory) | R (factory) | R/W (org) | R / Insert own (factory) |
| `ai_detections` / `processing_jobs` | R (org) | R (factory) | R (factory) | R (factory) | R (factory) | R (org) | R (factory) |
| `verification_decisions` | R (org) | R/W (factory) | R/W (factory) | R (factory) | — | R (org) | Insert/R own (factory) |
| `predictive_assessments` | R (org) | R (factory) | R (factory) | R (factory) | R (factory) | R (org) | — |
| Alerts & Investigations | R/W (org) | R/W (factory) | R/W (factory) | R/W (factory) | R/W (factory) | R (org) | R / Comment (factory) |
| `model_registry` / `datasets` | R (org) | — | R (org) | — | — | R/W (org) | — |
| `integrations` | R (org) | R (factory) | — | — | — | R/W (org) | — |
| `audit_logs` | R (org) | — | — | — | — | R (org) | — |

> **Worker & Inference Writes:** `processing_jobs` status mutations, `extracted_frames` inserts, `ai_detections` inserts, and `predictive_assessments` inserts are **NOT granted to browser roles**. They execute strictly through `service_role` inside authenticated Edge Functions (`worker-callback`) or verified worker contexts.

## 4. Storage RLS Path Convention

Every object inside private buckets MUST follow the tenant-prefixed key shape:

```text
{organisation_id}/{factory_id}/{resource_id}/{filename}
```

Example:
```text
9f8b.../3a1c.../7e20.../original.mp4
9f8b.../3a1c.../7e20.../frames/frame_000120_ms4000.jpg
9f8b.../3a1c.../7e20.../evidence/det_44ab_crop.png
```

Storage policies on `storage.objects` validate bucket membership AND `private.can_access_storage_path(name)`. Files uploaded outside this path convention are rejected by PostgreSQL RLS.

## 5. Immutability & Cross-Tenant Rules

- `audit_logs`: **Append-only.** No `UPDATE` or `DELETE` policy exists for any authenticated role.
- `ai_detections`: **Immutable model outputs.** Only `INSERT` by `service_role`; no `UPDATE` or `DELETE` for user roles.
- **No `USING (true)` policies** anywhere on tenant tables.
- **Cross-tenant URL tampering:** Changing a `/machines/[id]` or `/quality/video/[id]` ID or query parameter returns zero rows from PostgreSQL, resulting in a clean `404 Not Found` rather than leaking metadata.
