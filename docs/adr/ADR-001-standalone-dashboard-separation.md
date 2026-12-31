# ADR-001: Standalone Dashboard Application Separation

- **Status:** Accepted
- **Date:** 2026-12-31
- **Decision Makers:** TexNexa Architecture Team

## Context
TexNexa consists of two distinct digital surfaces:
1. **Public Digital Presence (`www.texnexa.com`, illustrative):** marketing, solutions overview, enquiry capture, company information.
2. **TexNexa Dashboard Application (`app.texnexa.com`, illustrative):** authenticated manufacturing intelligence platform for factory owners, plant heads, quality/production managers, maintenance engineers, AI/system admins, and operators/inspectors.

## Decision
Develop and deploy the **TexNexa Dashboard Application** as a **completely standalone repository and deployment** (`d:\Sem8\Dashboard`).

- Zero code, shell, layout, or runtime dependency on the public website.
- Independent authentication domain, session cookies, backend configuration, and deployment pipeline.
- Public website integration is restricted strictly to an outbound hyperlink (e.g., an *Application Login* CTA pointing to the dashboard's `/login` route).

## Consequences
- **Positive:** Reduced blast radius, independent release cadence, strict security/auth boundary, clearer multi-tenant compliance posture.
- **Negative:** Shared brand assets (logo mark, colour tokens) must be synced deliberately rather than imported from the marketing site.
