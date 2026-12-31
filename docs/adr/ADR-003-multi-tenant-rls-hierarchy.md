# ADR-003: Multi-Tenant Hierarchy & PostgreSQL Row Level Security

- **Status:** Accepted
- **Date:** 2026-12-31

## Context
TexNexa serves multiple organisations, each operating one or more factories with distinct departments, configurable textile processes, machines, and production lines. Users hold one of seven roles (`factory_owner`, `plant_head`, `quality_manager`, `production_manager`, `maintenance_engineer`, `ai_system_admin`, `operator_inspector`). A user must never access another organisation's or unauthorized factory's records by manipulating URLs, API parameters, or Supabase queries.

## Decision
1. Anchor all operational data around the canonical hierarchy:
   `organisations → factories → departments → manufacturing_processes → machines / production_lines → events & observations`.
2. Model dual membership scopes:
   - `organisation_memberships` (org-wide roles such as `factory_owner` and `ai_system_admin`).
   - `factory_memberships` (factory-scoped operational roles such as `plant_head`, `quality_manager`, `production_manager`, `maintenance_engineer`, `operator_inspector`).
3. Enforce **PostgreSQL RLS** on every tenant-owned table and on `storage.objects`:
   - Place helper functions (`current_user_org_ids()`, `has_factory_access(...)`, `has_permission(...)`) in a non-exposed `private` schema with `SECURITY DEFINER` and pinned `search_path = ''` to prevent RLS recursion and search-path hijacking.
   - Index all RLS predicate columns (`organisation_id`, `factory_id`, `user_id`) for predictable query plans.
   - Keep `audit_logs` append-only (no `UPDATE`/`DELETE` policies for regular roles).
   - Reserve `service_role` strictly for trusted server-side/worker operations; never expose it to browser bundles.

## Consequences
- **Positive:** Defense in depth—even direct PostgREST queries or tampered URL parameters cannot leak cross-tenant data.
- **Negative:** Policy changes require rigorous migration review and automated cross-tenant negative tests in Stage 7.
