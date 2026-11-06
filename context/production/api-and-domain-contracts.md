> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# API and Domain Contracts (proposed)

All paths are **proposed**, not implemented. Use Next.js route handlers or server actions consistently; do not expose internal database entities directly.

| Endpoint | Method | Purpose | Required controls |
|---|---|---|---|
| `/api/products` | GET, POST | List/create research candidates | session, workspace scope, validation, pagination |
| `/api/products/[id]` | GET, PATCH, DELETE | View/edit/archive product | ownership/role, audit |
| `/api/collections` | GET, POST | Collection list/create | workspace scope |
| `/api/collections/[id]/products` | POST, DELETE | Assign/remove product | both resources same workspace |
| `/api/suppliers` | GET, POST | Supplier directory | workspace scope, source labels |
| `/api/offers` | GET, POST | Supplier quotations | currency, MOQ and provenance |
| `/api/profit-scenarios` | POST, GET | Calculate/store scenarios | server-side decimal validation |
| `/api/comparisons` | GET, POST | Side-by-side research | product ownership checks |
| `/api/ai/research` | POST | Grounded research summary | consent, rate limits, source citations |
| `/api/exports` | POST | Request export | authorization, bounded dataset, audit |

## Conventions
- All responses must omit secrets and unrelated tenant data.
- Validate request body, query, IDs, pagination and enum values with Zod.
- Use stable error codes: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `RATE_LIMITED`, `UPSTREAM_UNAVAILABLE`.
- Apply idempotency keys for actions that create paid external requests or exports.
- Add bounded pagination and input size limits; audit sensitive changes.
- No scraping or unauthorized marketplace access.

## Financial calculation contract
Inputs: selling price, sourcing unit cost, inbound freight, duty, shipping, marketplace fee inputs, taxes and other charges, all with currency and assumptions. Outputs: net proceeds, total cost, estimated profit, margin %, ROI %, break-even price. Use decimal arithmetic, documented VAT/tax treatment, explicit fee version and reproducible calculation snapshots. Tax/fee assumptions must be verified for each selling scenario; do not encode unverified Saudi tax advice as fixed universal rules.
