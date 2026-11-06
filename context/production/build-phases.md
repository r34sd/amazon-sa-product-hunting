> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# End-to-End Production Build Phases

**Rule:** complete one phase, test and obtain approval before continuing. Existing code must be audited, not overwritten blindly.

| Phase | Deliverable | Exit gate |
|---|---|---|
| 0 | Repository audit, gap analysis, chosen stack and architecture decision | No destructive changes |
| 1 | Design tokens, shell, reusable components from final v2 prototype | Responsive UI approved |
| 2 | Auth.js login/signup and workspace onboarding | Auth tests and tenant isolation |
| 3 | Prisma 7 schema + Neon migrations + safe dev seed | Migration reviewed; seed idempotent |
| 4 | Product research, notes, collections, shortlist | Real persisted CRUD and authorization |
| 5 | Suppliers, offers, comparisons | Currency and provenance validated |
| 6 | Profit calculator and scenarios | Decimal tests and assumptions shown |
| 7 | Dashboard analytics and exports | Accurate aggregations and scoped exports |
| 8 | Grounded AI assistant/agent tools | Eval suite, budget limits, source citations |
| 9 | Security hardening, E2E, CI, monitoring, backups | Release checklist passes |
| 10 | Approved private staging/production launch | Owner approval and rollback plan |

Dashboard phase 1–3 specs are **UI work packages**, not the entire project roadmap. Integrate real dashboard data only after backend authorization and data models are ready.
