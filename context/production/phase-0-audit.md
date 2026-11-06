> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Phase 0 — Repository audit and gap analysis

**Date:** 2026-11-05
**Scope:** Read-only audit of the repository against `CLAUDE.md`, the PRD, production docs, database/seed specs and the v2 prototype. This phase changed no app code. One earlier edit is listed under §6.
**Status:** Awaiting owner review before Phase 1.

## 1. What exists today

| Area | Finding |
|---|---|
| Git | One commit (`a85fbfa Initial commit from Create Next App`) on `master`. Everything else is uncommitted. |
| Framework | Next.js **16.4.5** (Turbopack), React **19.3.0**, TypeScript **5.9.3**, Node 24.12 / npm 11.19 |
| Styling | Tailwind **4.3.4**, loaded through the `@tailwindcss/turbopack` loader in `next.config.ts` (no PostCSS config); `tw-animate-css`; `shadcn/tailwind.css` |
| Components | shadcn `base-nova` style on `@base-ui/react` 1.9.0: 14 primitives in `src/components/ui/` (avatar, badge, button, card, dialog, dropdown-menu, input, select, separator, sheet, skeleton, table, tabs, tooltip). None are used yet. They import `cn` from the `cn` package (shadcn's clsx + tailwind-merge replacement), re-exported by `src/lib/utils.ts`. |
| Other UI deps | `motion` 14.9.1, `recharts` 3.10.1, `lucide-react` 1.69.0 (every icon the v2 nav uses is present), `class-variance-authority` |
| Routes | Only the Create Next App default `/` (and `/_not-found`). No app shell, auth or feature routes. |
| Next config | `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, `experimental.agentFeedback: true` |
| Backend | **None.** Prisma, `@prisma/client`, `next-auth`/Auth.js and the Prisma adapter aren't installed. There's no `prisma/` folder, no migrations and no server actions or route handlers. `zod` 4.6.7 is installed only as a transitive dependency. |
| Supabase | No Supabase code, packages or environment variables. Nothing to migrate. |
| Tests / CI | No test runner, no tests, no `.github/workflows`. Scripts: `dev`, `build`, `start`, `lint`. |
| Env | `.env.example` (placeholders only, matching `context/production/environment.example`). No real `.env` files. |

## 2. Baseline checks (run 2026-11-05)

| Command | Result |
|---|---|
| `npx tsc --noEmit` | ✅ pass |
| `npm run build` | ✅ pass: 2 static routes; Cache Components and Partial Prefetching enabled |
| `npx eslint src` | ✅ pass (0 problems) |
| `npm run lint` (whole repo) | ❌ **fails: 6 errors, 24 warnings, all in the three copies of the prototype's `support.js`** (`context/references/`, `Product Hunting App prototype/`, `design/`). There are none in app code. |
| `npm audit --omit=dev` | 6 advisories (2 low, 4 moderate), all inside the **shadcn CLI**'s own dependency tree (`ts-morph` → `minimatch`, `@shadcn/registry` → `deepmerge`). None reach the browser bundle. `npm audit fix --force` would downgrade shadcn to 1.0.0, so **don't run it**. |

## 3. Repository findings that need action

| # | Finding | Risk | Proposed action |
|---|---|---|---|
| R1 | `.gitignore` has `.env*`, which **also ignores `.env.example`**, so the placeholder env file will never be committed | Missing setup docs for anyone cloning the repo | Add `!.env.example` (Phase 1) |
| R2 | `npm run lint` fails on reference prototype JS | CI would fail; it hides real lint errors | Add `context/references/**` and the other prototype copies to `globalIgnores` in `eslint.config.mjs` (Phase 1) |
| R3 | Three identical copies of the prototype: `context/references/` (canonical), `Product Hunting App prototype/` + `.zip` (owner-supplied), `design/` (extracted by Claude) | Confusion; lint noise; repo bloat | Delete `design/` (Claude-created). **Owner decision:** delete or keep the root zip and folder. |
| R4 | Stray `Untitled` file containing `npx tree-cli -l 10 -I "node_modules,.next,.git"` | Clutter | **Owner decision:** delete |
| R5 | `experimental.agentFeedback: true` makes `next dev` **write a managed block into `AGENTS.md`** when it detects an AI agent | It would silently edit the project's instruction file | **Owner decision:** turn it off, or accept the managed block |
| R6 | `cacheComponents` + `partialPrefetching` are on | Session reads (Auth.js) must sit behind `<Suspense>` or use `use cache: private`, and dynamic `searchParams` reads need Suspense. This affects Phases 2–4, not Phase 1. | Keep, and follow `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md` in Phase 2 |
| R7 | `shadcn` (a CLI) is a runtime `dependency` | The audit advisories show up under production deps | Move it to `devDependencies`. It's still needed at build time for `shadcn/tailwind.css`. Low priority. |
| R8 | The original `globals.css` had `--font-sans: var(--font-sans)` (refers to itself), so Geist wasn't actually applied through the token | Wrong font | Already fixed in the draft (see §6) |
| R9 | `README.md` was replaced by the docs-kit text and has no run instructions | Onboarding friction | Add a short "Run locally" section in Phase 1 |
| R10 | Nothing beyond the scaffold is committed | Work could be lost; no baseline to diff against | **Owner decision:** commit the docs and package baseline (on a branch) before Phase 1 |

## 4. Documentation conflicts found

| # | Conflict | Resolution (per START-HERE authority order) |
|---|---|---|
| D1 | `coding-standards.md` §3–5, `project-spec.md` TECHNICAL and the prototype copy still say Supabase Auth / RLS | Superseded: Prisma 7 + Neon + Auth.js, authorization in the service layer |
| D2 | **Prototype copy shows Supabase:** sign-in footer "Secured with Supabase Auth · workspace data isolated by RLS"; Integrations card "Supabase · Connected" | Rewrite when those screens are built. Never show "Connected" for something that isn't connected. |
| D3 | Provenance: the PRD uses `VERIFIED/USER_ENTERED/ESTIMATED/MISSING/STALE`; `architecture.md` uses `MANUAL/ESTIMATED/AUTHORIZED_API/DEMO` | Not a conflict: two dimensions. The **field provenance label** is the PRD set; the **data origin / source type** is the architecture set. Schema to be decided in the DB phase. |
| D4 | Research status: PRD/prototype `NEW`; seed-spec `DISCOVERED` | Use `NEW` (PRD outranks the seed spec). The seed spec says "mapped to the actual schema enums". |
| D5 | Prototype funnel has an "Approved" stage that isn't a status | PRD §6.3 allows a separate manual approval marker. Show it with a count only once that marker exists; otherwise label it clearly. |
| D6 | Demo data: the prototype uses real-looking ASINs (`B0C1XK7Q2M`) and supplier company names; seed-spec **forbids** both (12 fictional products, "Demo Supplier A") | Follow the seed spec for fixtures. Needed in Phase 3, not Phase 1. |
| D7 | Phase numbering differs across `build-phases.md`, `implementation-roadmap.md`, PRD §12, `database-spec.md` §12 and `current-feature.md` | They agree on the order. Use the `current-feature.md` checklist as the tracker. |
| D8 | Prototype route/label differences: prototype "AI Insights" vs phase-1 spec `/assistant`; the spec's route list omits **Integrations**, which the prototype has | Use `/assistant` labelled "AI Insights". Integrations needs a decision (§7). |
| D9 | Prototype calculator hardcodes 15% VAT and referral fee on the VAT-inclusive price | These are example assumptions only. They must be configurable and labelled in the calculator phase. |

## 5. Gap analysis against the v2 prototype and PRD

| Capability | v2 prototype | Repo today | Planned phase |
|---|---|---|---|
| Design tokens, Geist, keyframes, reduced motion | ✔ | Draft in `globals.css` (§6) | 1 |
| App shell: sidebar, header, search, Sample data badge, page header | ✔ | ✘ | 1 |
| Toast, loading skeleton, empty / permission / error state blocks | ✔ | ✘ | 1 |
| Collapsible sidebar, mobile drawer, user area, sign-out | ✔ | ✘ | 2 (UI) |
| Sign-in (lamp), sign-up, workspace naming, first product | ✔ | ✘ | 2 (UI only, labelled demo) |
| Dashboard (metrics, activity, profitability, funnel, categories, AI insights) | ✔ | ✘ | 3 (demo fixtures) |
| Auth.js + Prisma 7 + Neon + workspaces + isolation tests | n/a | ✘ | after the UI phases, needs approvals |
| Research list/detail, provenance, collections | ✔ | ✘ | later |
| Suppliers, quotes, compare | ✔ | ✘ | later |
| Profit calculator (decimal, tested, configurable VAT) | ✔ (float, hardcoded) | ✘ | later |
| AI assistant, CSV export, integrations, settings | ✔ | ✘ | later |
| Test runner (Vitest), E2E (Playwright), CI | n/a | ✘ | add with the first business logic (calculator/validation) |

## 6. Changes made before this audit (disclosure)

- `src/app/globals.css` was rewritten **before** `CLAUDE.md` was read. It adds the v2 tokens (`canvas`, `panel`, `line`, `ink`, `dim`, `lime`, `amber`, `danger`, …), maps the shadcn variables onto them, adds `nav` (900px) and `wide` (1100px) breakpoints, ports the prototype keyframes, adds a reduced-motion override and fixes R8. Lint, typecheck and build pass with it. It's proposed as the starting point for Phase 1 and can be reverted with `git checkout src/app/globals.css`.
- `design/` was extracted from the zip (a duplicate; see R3).

## 7. Proposed Phase 1 plan (file by file)

**Goal (dashboard-phase-1-spec):** tokens, responsive shell, header, Sample data badge, breadcrumb/title region, toast and state components, and placeholder routes. No data fetching, no backend, no deployment.

| File | Change |
|---|---|
| `.gitignore` | `!.env.example` (R1) |
| `eslint.config.mjs` | Ignore prototype reference folders (R2) |
| `src/app/globals.css` | Keep or adjust the §6 draft |
| `src/app/layout.tsx` | Title "Product Hunting", description, `className="dark"`, Geist variables |
| `src/app/page.tsx` | Redirect `/` → `/dashboard` |
| `src/lib/navigation.ts` | Nav config: label, href, lucide icon, `available` flag (from v2 order) |
| `src/components/layout/app-shell.tsx` | Grid: sticky 220px sidebar plus main; below 900px the sidebar is hidden and a menu button shows (the drawer is Phase 2) |
| `src/components/layout/sidebar-nav.tsx` | Brand mark, nav list with lime active state (`usePathname`), static user block |
| `src/components/layout/top-bar.tsx` | Search field (disabled, "coming soon"), **Sample data** badge, workspace pill (≥1100px), "+ Add product" (demo/disabled), avatar |
| `src/components/layout/page-header.tsx` | Mono breadcrumb, H1, subtitle |
| `src/components/feedback/state-block.tsx` | Empty / permission / error variants (v2 copy, without Supabase wording) |
| `src/components/feedback/loading-skeleton.tsx` | v2 pulse skeleton |
| `src/components/feedback/toast.tsx` | `role="status"` toast with a Motion enter/exit that respects reduced motion |
| `src/components/data/provenance-badge.tsx`, `status-pill.tsx` | v2 label styles (the provenance labels the PRD defines) |
| `src/app/(app)/layout.tsx` | Wraps routes in `AppShell` |
| `src/app/(app)/{dashboard,research,collections,compare,suppliers,calculator,assistant,reports,settings}/page.tsx` | `PageHeader` with v2 copy plus a "Coming in a later phase" state block |
| `src/app/(auth)/sign-in/page.tsx`, `onboarding/page.tsx` | Placeholder screens only (built in Phase 2) |
| `README.md` | Add a "Run locally" section (R9) |
| `context/current-feature.md` | Record Phase 1 progress |

**Phase 1 verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build`. Then a manual check in `npm run dev` at ≥1100px, 900–1100px and <900px; keyboard tab order and focus rings; reduced-motion emulation; a side-by-side comparison with the v2 HTML.

## 8. Decisions needed from the owner

1. Approve the Phase 1 plan in §7. Keep the `globals.css` draft?
2. R3: delete the root `Product Hunting App prototype/` folder and `.zip` (identical to `context/references/`)? Delete `design/`?
3. R4: delete `Untitled`?
4. R5: keep `experimental.agentFeedback` (it edits `AGENTS.md` during `next dev`)?
5. R10: commit the current docs and package baseline on a feature branch before Phase 1?
6. D8: include an **Integrations** route (marked as coming soon) in the sidebar?
7. Still open from the PRD and decision register, not needed for Phase 1: Auth.js providers, Neon region and branches, VAT/fee assumptions, AI provider, hosting.
