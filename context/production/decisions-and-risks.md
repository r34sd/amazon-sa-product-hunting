# Decision Register and Risks

## Confirmed by user
- **2026-11-06: Clerk for authentication and Convex (convex.dev) for the database and backend — final decision.** Supersedes the 2026-11-05 decision (Prisma ORM 7 + Neon PostgreSQL + NextAuth/Auth.js), which itself superseded Supabase.
- Final v2 HTML prototype is the visual reference.
- Amazon.sa research first; broader marketplace support is future extensibility.
- Build a real, secure, portfolio-quality SaaS; no fabricated live data.
- Supplier platforms: Alibaba, Made-in-China and AliExpress (AliExpress kept).
- Pages render on the server; client components only where interaction needs them.

## Requires approval
| Decision | Why it matters |
|---|---|
| Clerk sign-in methods: email + password / Google / email code or link | Onboarding, recovery and the custom lamp sign-in flow |
| Workspaces via Clerk Organizations; roles; invites | Tenant model, permissions matrix, invite emails |
| Convex and Clerk regions / data residency | Where Saudi users' research and identities are stored; privacy obligations |
| Clerk and Convex plans (free tier vs paid) | Recurring cost; paid services need explicit approval |
| Creating the Clerk application and Convex project (owner's accounts) | External accounts, keys and billing belong to the owner |
| Authorized Amazon and supplier APIs | Legality, pricing, reliability and data availability |
| Saudi fee/VAT assumptions | Profit accuracy; need effective dates and user-editable inputs |
| AI provider and data-sharing policy | Privacy, latency, cost and model capabilities |
| Hosting, storage, mail and job providers | Deployment and recurring cost |
| Billing/subscriptions and public sign-up | Additional security and compliance scope |
| Data retention and user deletion policy | Privacy and operational obligations (Clerk + Convex both hold user data) |

## High-priority risks
- **Older documents still describe Prisma/Neon/Auth.js (and Supabase):** follow the 2026-11-06 decision; each carries a dated "final stack" note.
- **Tenant isolation is code, not database policy:** Convex has no row-level security, so every function must check identity and workspace membership; shared helpers + negative tests with two workspaces are mandatory.
- **Vendor lock-in:** Convex's function/database model and Clerk's identity model are proprietary; keep domain logic in plain TypeScript (`src/lib/*`, already pure and tested) so it stays portable.
- **Data residency and privacy:** confirm which regions Clerk and Convex store data in before real users are invited.
- **Seed scripts accidentally targeting production:** seed only the Convex development deployment, with explicit refusal guards.
- **Marketplace access not authorized:** manual data entry first, never fake live metrics.
- **AI hallucinations and prompt injection:** provenance, tool allowlists, approvals and evals.
