> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Step-by-step development playbook

This is a requirements and design package, **not a working source code repository or deployed SaaS**. The provided HTML is a visual prototype, not proof of functional implementation.

## First, establish the baseline
1. Review `MASTER-PRD.md` and open `context/references/Product Hunting App v2.dc.html` locally as your visual reference.
2. Confirm the technology decisions and unresolved questions in `context/production/decisions-and-risks.md`.
3. If you have existing app code, audit it first and preserve it; do not initialize a new project on top of it.
4. Do not create external services, run migrations against remote databases or deploy without explicit approval.

## Build sequence and done criteria

### 1. UI foundation
Create Next.js TypeScript app (if none exists), Tailwind/shadcn, theme, typography, responsive shell and header. Compare visually with v2 prototype. Done when keyboard navigation and mobile layout work.

### 2. Sidebar and dashboard mock
Implement navigation, summary cards, charts, product/collection lists and details with clearly labeled fictional data. Done when controls have meaningful local behavior, states and responsive layouts.

### 3. Authentication and database
Connect Neon development branch, Prisma 7 and Auth.js. Implement onboarding and server-side workspace isolation. Done when separate users cannot see each other's data, verified by tests.

### 4. Product research and collections
Implement URL/ASIN validation, manual capture, CRUD, status, notes, collections and provenance. Done when data survives refresh and authorization tests pass.

### 5. Supplier quotes and comparisons
Build supplier records, offers, MOQ, lead time, shipping, comparison tables and auditability. Done when comparisons are reproducible and user-sourced data is labeled.

### 6. Profit calculator
Implement decimal arithmetic and versioned scenarios with clear VAT assumptions, fees, margin, ROI, break-even. Done when unit tests cover edge cases and values match documented formulas.

### 7. AI research assistant
Use tenant-authorized retrieval and deterministic financial tools, with evidence and uncertainty. Done when hallucination, injection and cross-workspace tests pass.

### 8. Production release
CI, unit/e2e tests, access-control reviews, secure config, monitoring, backup/restore drills, error reporting, deployment to approved private environment. Done when acceptance checklist is signed off.

## Example first instruction for Claude Code / Codex

> Audit the existing project without changing anything. Read the master PRD, production architecture, security rules, and the v2 HTML prototype. Propose a gap analysis and a Phase 1 UI plan only. Use Next.js App Router, TypeScript, Tailwind and shadcn/ui. Preserve the approved charcoal/lime visual design. Do not integrate a database, run migrations, create remote services, or deploy. Wait for my approval before writing code.
