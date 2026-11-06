> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Amazon.sa Product Hunting AI App — Complete Project Documentation Kit

**Assembled 5 November 2026.** This bundle combines the latest master PRD, prior project discussions reflected in specifications, approved v2 visual prototype, design references, technical architecture, database and seed plans, security, testing, operations and step-by-step implementation guidance.

**Not a runnable app:** It does not contain an implemented Next.js product, working Neon database, deployed URL, or live marketplace integration. It is a comprehensive starting specification package.

**Start with:** `MASTER-PRD.md`, `BUILD-THIS-STEP-BY-STEP.md`, `context/production/START-HERE.md`, then open `context/references/Product Hunting App v2.dc.html`.

**Final stack:** Next.js + TypeScript + Tailwind + shadcn/ui + Motion + Recharts + **Clerk** (authentication) + **Convex** (database and backend), decided 2026-11-06. Older Prisma/Neon/Auth.js and Supabase references in preserved materials are superseded.

**Design:** v2 HTML is the visual reference; it may require local assets/scripts to preview exactly.

**Privacy:** Never commit secrets; use local `.env` and only safe placeholder examples. Do not publish without approval.

## Run locally

Requires Node.js 20+ (developed on Node 24) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks:

```bash
npx tsc --noEmit   # type check
npm run lint       # ESLint (prototype reference files are ignored)
npm run build      # production build
```

No database, authentication provider or external API is configured yet. Copy `.env.example` to `.env.local` only when a later phase needs it, and never commit real secrets.

Current progress lives in `context/current-feature.md`. The Phase 0 audit is in `context/production/phase-0-audit.md`.
