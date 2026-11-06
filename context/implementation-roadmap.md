> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Step-by-step implementation roadmap — final v2 prototype

## Design and source-of-truth hierarchy
1. Security, privacy, calculations, provenance and authorized integrations: `project-overview.md`, `project-spec.md`, `coding-standards.md`.
2. Visual design, layout, wording and navigation: `references/Product Hunting App v2.dc.html` and its `support.js`.
3. Dashboard implementation sequence: `features/dashboard-phase-{1,2,3}-spec.md`.
4. Older dashboard screenshot is secondary inspiration only.

## Phase 0 — Audit and initialize
- Inspect the real repository and its existing `package.json`, routes, Supabase schema/migrations, auth, env files, dependencies and tests. Do not run migrations or replace code blindly.
- If no app exists, create Next.js App Router with TypeScript, Tailwind, ESLint, `src/` and `@/*`.
- Add shadcn/ui, Lucide, Motion for React and Recharts only as needed. Verify `npm run dev`, lint and build.
- Keep the v2 `.dc.html` as reference; it is not a Next.js component.

## Phase 1 — Visual foundation
- Implement theme, typography, shell, header, placeholders, responsive design and accessibility per dashboard Phase 1.
- Validate desktop/tablet/mobile, reduced motion, keyboard, lint and build. Review before proceeding.

## Phase 2 — Navigation and account UI
- Implement v2 sidebar and mobile drawer per dashboard Phase 2.
- Build sign-in, sign-up, workspace naming and optional first-product onboarding screens as frontend-only prototypes first.
- Do not claim login works until Supabase Auth and server-side access control are implemented.

## Phase 3 — Dashboard visuals
- Implement v2 cards, internal research activity, profitability, funnel, categories, AI insights and demo/empty states per dashboard Phase 3.
- Label fixtures as sample; no Amazon traffic, live fees or invented AI evidence.

## Phase 4 — Auth, workspace and database
- Audit existing Supabase setup and migrations; reuse before modifying.
- Implement Auth, sessions, organizations, memberships and least-privilege RLS. Verify cross-workspace denial with automated tests. Never expose server secrets.

## Phase 5 — Research and collections
- Implement save Amazon.sa URL/ASIN, validated ASIN parsing, manual field input, field-level provenance, dates, notes and statuses.
- Implement product list/detail/drawer, create/rename/archive collections, membership and item assignment. Test CRUD, ownership and empty states.

## Phase 6 — Suppliers and comparisons
- Implement dated Alibaba/Made-in-China/AliExpress manual quotes, original currency, MOQ, lead time, source link and provenance.
- Implement comparisons that show missing and stale values without filling gaps.

## Phase 7 — Profit calculator
- Implement scenario persistence and decimal-safe calculations. Explicitly document selling-price VAT basis, cost basis, referral fee basis, shipping, customs, returns and advertising assumptions.
- Treat prototype's 15% VAT and referral-fee behavior as example assumptions to validate with applicable current guidance, not a universal hardcoded tax rule.
- Add deterministic unit tests for zero/negative inputs, missing fields, VAT treatment, rounding, margin, ROI and break-even.

## Phase 8 — AI, export and integrations
- Add evidence-grounded AI over authorized workspace records, source references, missing-data warnings and no autonomous supplier outreach.
- Implement CSV export with authorization and CSV formula-injection protection. XLSX/PDF later.
- Add authorized marketplace APIs only after credentials, access rights and source freshness are verified; manual mode remains usable.

## Phase 9 — Hardening and deployment
- Threat model, RLS tests, input validation, CSRF/session checks, rate limits, secret scanning, dependency audit, accessibility, responsive/E2E and observability.
- Configure private deployment and environment variables only with explicit approval; validate URL and release notices after deployment.

## Prompt to start Phase 0
> Inspect my existing repository and read all `context/*.md`, `context/features/*.md` and `context/references/Product Hunting App v2.dc.html`. Do not code yet. Produce a gap analysis of existing Next.js routes, components, Supabase schema/auth/RLS, tests and dependencies against the v2 design. List conflicts, proposed changes, risks, and a file-by-file Phase 1 plan. Do not deploy, migrate the database, or connect APIs. Wait for my approval.
