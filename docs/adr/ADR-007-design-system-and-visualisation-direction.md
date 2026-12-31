# ADR-007: Light-First Industrial Design System & Visualisation Strategy

- **Status:** Accepted
- **Date:** 2026-12-31

## Context
Factory control rooms, QA stations, and executive laptops run extended daily shifts. Dark neon SaaS themes reduce sustained readability and compete with operational alert colours.

## Decision
1. **Light-first design tokens** configured in Tailwind CSS v4 (`@theme inline`):
   - Primary Indigo `#1E2A5A`
   - Primary Teal `#0F766E`
   - Main Background `#F8FAFC`
   - Surface `#FFFFFF`
   - Primary Text `#0F172A`
   - Secondary Text `#64748B`
   - Borders `#E2E8F0`
   - Semantic status: Success `#16A34A`, Warning `#D97706`, Critical `#DC2626` (always paired with text labels and/or icons — never colour alone).
2. **Typography:** `Inter` (weights 400–800) loaded via `next/font/google`, enforcing `font-variant-numeric: tabular-nums` on all KPI values, timestamps, table numerics, and axis labels.
3. **Component style:** Crisp 1px borders, compact restrained corner radii (`6px`–`8px`), minimal elevation, subtle industrial transitions, desktop-first density with responsive tablet/mobile drawers.
4. **Visualisation Engine (Stage 3+):** Standardize on **Apache ECharts** wrapped behind reusable typed TexNexa chart components supporting time-series, multi-series, bar/stacked bar, heatmap, Pareto, scatter, distribution, gauge, SPC control charts, forecast overlays, anomaly markers, threshold bands, event annotations, zoom/pan, and provenance legends. ECharts is intentionally deferred from Stage 2 bundle dependencies until Stage 3 to keep the foundation lean.

## Consequences
- **Positive:** High legibility, accessible contrast, zero decorative clutter, lean Stage 2 bundle, clear path for all 12 industrial chart types in Stage 3.
- **Negative:** Requires disciplined PR/code review to avoid introducing ad-hoc hex colors or duplicate UI primitives.
