# Decision Register and Risks

## Confirmed by user
- Prisma ORM 7, Neon PostgreSQL, NextAuth/Auth.js; **not Supabase** for new implementation.
- Final v2 HTML prototype is the visual reference.
- Amazon.sa research first; broader marketplace support is future extensibility.
- Build a real, secure, portfolio-quality SaaS; no fabricated live data.

## Requires approval
| Decision | Why it matters |
|---|---|
| Auth.js providers: credentials/OAuth/email | Changes schema, password handling and onboarding |
| Neon regions and branch strategy | Latency, residency, backup, isolation |
| Authorized Amazon and supplier APIs | Legality, pricing, reliability and data availability |
| Saudi fee/VAT assumptions | Profit accuracy; need effective dates and user-editable inputs |
| AI provider and data-sharing policy | Privacy, latency, cost and model capabilities |
| Hosting, storage, mail and job providers | Deployment and recurring cost |
| Billing/subscriptions and public signup | Additional security and compliance scope |
| Data retention and user deletion policy | Privacy and operational obligations |

## High-priority risks
- Old Supabase references in historical documents: follow current architecture decision and audit old code before migration.
- Seed scripts accidentally targeting production: explicit branch allowlist and refusal safeguards.
- Marketplace access not authorized: manual data entry first, never fake live metrics.
- AI hallucinations and prompt injection: provenance, tool allowlists, approvals and evals.
- Multi-tenant authorization mistakes: explicit checks and negative tests.
