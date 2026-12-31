# ADR-006: Data Trust, Provenance & Honest Unconfigured States

- **Status:** Accepted
- **Date:** 2026-12-31

## Context
Conventional dashboard prototypes routinely fabricate KPIs, show mock integrations as "Connected", or display placeholder AI predictions as live observations. TexNexa requires strict industrial transparency.

## Decision
1. Define a canonical `DataStatus` provenance taxonomy across database columns, API contracts, and UI components:
   - `live` — Verified recent ingestion within configured freshness SLA.
   - `delayed` — Verified source, last update beyond freshness SLA.
   - `offline` — Configured source currently unreachable or stale.
   - `demo` — Clearly labelled demonstration/sandbox data; never mixed with live KPIs silently.
   - `estimated` — Derived/interpolated figure with documented formula.
   - `unavailable` — Source, backend, or validated model not configured or no data exists.
2. Pair every KPI, chart series, integration card, AI observation, and topbar connectivity pill with an explicit `DataStatus` indicator and last-updated timestamp where applicable.
3. During Stage 2 (before a Supabase project is linked), the application MUST gracefully report `unavailable` / `unconfigured` status rather than pretending to be connected to a live factory or silently failing with runtime crashes.

## Consequences
- **Positive:** Eliminates silent misinformation; makes staged delivery honest and auditable for stakeholders and plant teams.
- **Negative:** Early stages show explicit empty/awaiting-connection states instead of deceptive mock numbers.
