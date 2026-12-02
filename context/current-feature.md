> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon + Auth.js plan and any Supabase references. Older entries below are kept as history.

# Current feature and delivery status

**How this file is kept:** updated after every step, and every step is pushed to GitHub `main` right after it's committed (owner requests, 2026-11-05). *Current status* is a snapshot that is rewritten each time. *History* is append-only, newest first: one entry per step, with date, time, branch, commit, what changed, why, how it was verified, and anything left open. Commit IDs are those after the 2026-11-05 history clean-up. A commit can't contain its own ID, so an entry for a docs-only commit gets its ID at the next update.

---

## Current status (as of 2026-12-03)

- **Stage:** The whole v2 interface runs on **fictional demo data**. Pages are server-rendered, with client components only for interaction. There is **no database and no real sign-in yet**.
- **Final stack (2026-11-06):** **Clerk** (authentication) + **Convex** (database and backend). Docs, `.env.example`, Integrations page and code comments updated; nothing installed or connected yet.
- **Working branch:** `docs/stack-clerk-convex` (contains all work); pushed to GitHub as `main`.
- **On GitHub** (private: `r34sd/amazon-sa-product-hunting`, branch `main`): **everything**, up to and including this update. Every future step is pushed right after it's committed.
- **Checks on the latest code:** `tsc`, `npm run lint`, `npm test` (62/62), `npm run build` all pass.
- **Demo video:** `AMAZON DEMO.mp4` (17 MB, project root) is in the repo and on GitHub, as the owner asked.
- **Mock data:** single source of truth is `src/lib/mock-data.ts` (current user, item types = categories, items = products, collections). `src/lib/demo/fixtures.ts` builds the demo workspace from it and adds only quotes, scenarios and the as-of date; `src/lib/demo.ts` reads the user from it.
- **⚠ Do not deploy.** There is no authentication or per-workspace isolation. Demo data sits in one shared in-memory store, so every visitor would see and change the same records. Deployment is blocked until Phase 4 (and Phase 9) are done and approved.

### Waiting on the owner
1. **Phase 4 setup (Clerk + Convex):** (a) create the Clerk application and the Convex project under your own accounts (Claude can't create external accounts), or approve Claude running `npx convex dev` while you're signed in; (b) sign-in methods in Clerk: email + password, Google, email code/link; (c) workspaces via Clerk Organizations? roles (admin + member) and invites now or later; (d) confirm regions / data residency and that the free tiers are fine for now.
2. **Quality gaps to fix before Phase 4** (needs approval to add two dev tools, `server-only` and Playwright): see *Known gaps* 1–3.
3. **Sign-off:** Phases 1–3 were never explicitly approved. "Proceed" was taken as approval.

### Known gaps (open)
1. **Browser tests aren't in the repo.** The Chrome checks were throwaway scripts; there are no committed, repeatable end-to-end tests (Playwright) and **no CI**, both of which the testing spec requires.
2. **No enforced server-only guard.** Server modules (`src/server/*`) stay off the client by convention only. Add `server-only` before the backend arrives (Convex admin/deploy keys and server helpers must never reach client code).
3. Sign-in and onboarding are fully client components. Onboarding could become a server page with small client pieces.
4. Not verified by hand: screen-reader behaviour; a full keyboard pass in a real browser.
5. Not built: search; adding products to collections; editing product fields; saving calculator scenarios; AI assistant; XLSX/PDF export; member invites.
6. Untracked duplicate files in the project root (safe to delete; deletion was blocked for Claude): `design/`, `Product Hunting App prototype/`, `Product Hunting App prototype.zip`, `Qannas-Design.zip`, `Product-Hunting-App-Nextjs.zip`, `Untitled`.

### Standing decisions (owner)
- **Stack: Clerk (authentication) + Convex (database and backend), final decision 2026-11-06.** Supersedes Prisma 7 + Neon + Auth.js (2026-11-05) and Supabase. The v2 HTML is the visual reference.
- Keep AliExpress (the PRD lists all three platforms).
- Pages render on the server; client components only where interaction needs them.
- Lamp: one smooth fade-in (no flicker); 1 s pause before it lowers into view.
- Page transitions: subtle fade + 10 px rise between pages; sidebar and header stay still; no animation on data refresh or filter changes.
- Sign-in: the lamp's light fades out while the whole scene blurs, then eases to dark, then the app fades in (dashboard prefetched so there's no wait on black).
- Finishing onboarding (account created) plays the same blur → dark → app fade-in as sign-in, via the shared `useEnterApp` / `EnterAppVeil` (`src/components/layout/enter-app.tsx`).
- No Claude/AI attribution in commits or pull requests.
- Update this file after every step (status + history), and push every committed step to GitHub `main` (after a secret scan; never force-push without explicit approval).
- Phase lifecycle: mark a phase 🔄 In progress when it starts and ✅ Completed when it's finished and verified, each with a dated history entry.

---

## Phase checklist

**Legend:** ⏳ Not started · 🔄 In progress · 🟡 Partly done (UI on demo data, no backend) · ✅ Completed

**Phase lifecycle:** when a phase starts it is set to **🔄 In progress** with its start date and a "Phase N started" history entry; the status and history are updated as each step of the phase lands; when it is finished and verified it is set to **✅ Completed** with its completion date and a "Phase N completed" history entry. Each change is committed and pushed.

**Current phase:** none in progress. **Next:** Phase 4, blocked on the owner's decisions (see *Waiting on the owner*).

| Phase | Status | Started | Completed | Notes |
|---|---|---|---|---|
| 0. Repository audit | ✅ Completed | 2026-11-05 | 2026-11-05 19:30 | Audit in `context/production/phase-0-audit.md` |
| 1. Design tokens and app shell | ✅ Completed | 2026-11-05 | 2026-11-05 19:42 | Owner sign-off assumed ("proceed") |
| 2. Navigation, sign-in and onboarding (demo) | ✅ Completed | 2026-11-05 | 2026-11-05 19:53 | Front-end only; owner sign-off assumed |
| 3. Dashboard on demo data | ✅ Completed | 2026-11-05 | 2026-11-05 20:15 | Owner sign-off assumed |
| 4. Authenticated workspaces (Clerk + Convex) | ⏳ Not started | — | — | Waiting on owner setup and decisions |
| 5. Research records and collections | 🟡 Partly done | — | — | Screens + server actions on an in-memory store; no database |
| 6. Supplier quotes and comparison | 🟡 Partly done | — | — | Same as 5 |
| 7. Tested profit scenarios | 🟡 Partly done | — | — | Exact, tested calculator; saving scenarios not built |
| 8. Evidence-grounded AI and CSV export | 🟡 Partly done | — | — | CSV export on the server; AI not connected |
| 9. Security review, E2E tests, private deployment | ⏳ Not started | — | — | Idle sign-out is UI-only; server-side session expiry comes with Clerk |

---

## History (newest first)

### 2026-12-03 · Demo video added to the repo (`docs/stack-clerk-convex`)
- **Why:** owner: "can u push the video and keep the github updated".
- **What:** committed `AMAZON DEMO.mp4` (17 MB) at the project root. It's under GitHub's 50 MB warning size, so plain git is used, not Git LFS. A copy also stays on the owner's Desktop. No code changes.
- **Verified:** secret scan of the staged files; pushed to `main`.
- **Note:** the previous entry's commit is `533c075`.

### 2026-11-06 02:10 · Final stack: Clerk + Convex (`docs/stack-clerk-convex`)
- **Why:** owner: "i would love to use clerk for authentication and convex.dev for database and backend thats ma final decision".
- **What:** recorded as the top-authority decision. Rewritten: `CLAUDE.md`, `AGENTS.md`, `context/production/START-HERE.md` (authority order), `architecture.md` (Clerk + Convex request flow, tenant security via per-function identity + membership checks since Convex has no row-level security, SSR via server-side Convex fetches with client islands for live updates) and `decisions-and-risks.md` (new approvals: sign-in methods, Clerk Organizations for workspaces, regions/residency, plans, owner-created accounts; new risks: isolation-in-code, vendor lock-in, data residency). Added a dated "final stack" note to 19 other documents; the database and seed specs are marked as Prisma-era, with a Clerk + Convex version due at the start of Phase 4. `.env.example` now lists Clerk and Convex placeholders. Integrations page shows "Database & backend (Convex)" and "Sign-in (Clerk)" as not set up; code comments updated. No packages installed and nothing connected.
- **Verified:** no remaining Prisma/Neon/Auth.js mentions in `src/`; `MASTER-PRD.md` still identical to `context/PRD.md`; `tsc`, lint, 62/62 tests, build pass.
- **Note:** the previous entry's commit is `559925f`.

### 2026-11-06 01:40 · Account creation plays the sign-in animation (`559925f`, `feat/onboarding-enter-transition`)
- **Why:** owner: "the animation should play the same as for once the account has been created".
- **What:** the "enter the app" transition moved into one shared module, `src/components/layout/enter-app.tsx` (`useEnterApp` hook + `EnterAppVeil`): blur veil (`phSignInVeil`, `VEIL_MS` 1.1 s), dashboard prefetch, open-app timing, `PageReveal` "arrive", reduced-motion shortcut, reset before Next hides the page. Sign-in now uses it (keeping its lamp-light fade on top); onboarding's final step uses it instead of jumping straight to the dashboard. While it runs, onboarding shows "Opening workspace…" with a spinner and disables Back/double submit.
- **Verified** (frame-by-frame, production build): onboarding finish blur 1.6 → 7.5 → 10.8 → 11.9 → 14.9 → 16 px (no jitter), app opens ~1.47 s and fades in by ~2.0 s, the same curve as sign-in. Sign-in re-checked after the refactor (same curve, light fade intact, app ~1.49 s). Two sign-in/sign-out rounds end clean. No console errors; `tsc`, lint, 62/62 tests, build pass.
- **Note:** the previous entry's commit is `3d290ff`.

### 2026-11-06 01:10 · Sign-in blurs the whole scene; blur bug fixed for sign-out too (`3d290ff`, `feat/sign-in-blur`)
- **Why:** owner: "once the signin button is clicked the animation should play smoothly like everything gets blurred".
- **What:** new `phSignInVeil` overlay starts with the light fade (0.15 s) and runs 1.1 s: the scene blurs first (0 → 12 px by 60%, darkness ≤ 0.35) and then eases to full dark (16 px, opaque); the app opens at ~1.3 s and fades in. Replaces the plain dark overlay; timings are `VEIL_MS` / `OPEN_APP_AT_MS`.
- **Bug found and fixed:** the CSS minifier (Lightning CSS) treats `backdrop-filter` and `-webkit-backdrop-filter` as duplicates and kept only the last, prefixed one, which Chrome ignores, so **no blur ever rendered in Chrome, including the existing sign-out transition**. Keyframes now write only the standard property; the build adds the Safari prefix itself (verified in the built CSS).
- **Verified** (frame-by-frame, production build): sign-in blur ramps 0 → 1.2 → 8 → 11 → 12 → 15 → 16 px with no jitter, darkness low until the end; app opens ~1.39 s and fades in by ~2.0 s. Sign-out blur now ramps 1.4 → 9.7 → 13.2 px (was 0). Screenshots at 0.45 s (clearly blurred) and 0.85 s (blurred, near dark). Two sign-in/sign-out rounds end clean. No console errors; `tsc`, lint, 62/62 tests, build pass.
- **Note:** the previous entry's commit is `b9c670e`.

### 2026-11-06 00:40 · Sign-in: lamp light fades out, then the app fades in (`b9c670e`, `feat/sign-in-light-fade`)
- **Why:** owner: "once i hit signin button the lamp light should fade out and then fade in the other pages".
- **What:** new sign-in sequence in `lamp-sign-in.tsx`: 0.15 s → the light goes off (beam fades via new `lampOff` keyframe; bulb, room glow, cord knob and card dim through their existing transitions; the hint fades away); 0.8 s → screen eases to full dark; 1.3 s → app opens and fades in from dark (`PageReveal` "arrive"). The cord can't be pulled mid-sign-in and the form can't be submitted twice. Timings are named constants (`LIGHT_OFF_AT_MS`, `LIGHT_FADE_MS`, `DARKEN_AT_MS`, `OPEN_APP_AT_MS`). The dashboard is prefetched while on the sign-in screen. Reduced motion: straight to the dashboard.
- **Verified** (frame-by-frame recording, production build): beam/room/card/bulb dim together 0.15–0.75 s with the beam never brightening; overlay reaches full dark ~1.35 s; app opens ~1.46–1.5 s and its dark cover fades 1 → 0 by ~2.0 s. Found and fixed during checks: the app opened at ~2.5 s (black wait) until the dashboard was prefetched; the "Light's on" hint stayed visible (entrance-animation fill beat the fade) until switched to a fade-out animation. Two sign-in/sign-out rounds still end on a clean dark sign-in screen. No console errors; `tsc`, lint, 62/62 tests, build pass.
- **Note:** the previous entry's commit is `7dc6406`.

### 2026-11-06 00:10 · Smooth page transitions (`7dc6406`, `feat/page-transitions`)
- **Why:** owner: "when i switch between dashboards and other like product research and others it should play smooth animations".
- **What:** React `<ViewTransition>` (browser View Transitions API; Next 16 guide "view-transitions"), no new dependencies. `PageTransition` wrapper used by `(app)/template.tsx` (section switches) and `research/` + `collections/` templates (list ↔ record). Old page fades out (120 ms); new page fades in and rises 10 px (≈320 ms), opacity/transform only (project-overview §7). Sidebar and header have their own `viewTransitionName` and don't animate. `default="none"`, so server-action refreshes and Suspense reveals don't re-animate the page. Reduced motion: pages switch instantly. Unsupported browsers: instant switch. Clicks pass through during the transition.
- **Verified** (recorded the browser's view-transition animations per navigation, production build): sidebar switches incl. revisits, opening a product, "← All products", opening a collection, and leaving a product page for another section each run exactly one fade-out + one fade-in/rise (no doubling); filter changes, status changes and reduced motion run none. Mid-transition screenshot: content fading, sidebar/header solid. No overflow at 390 px; no console errors; `tsc`, lint, 62/62 tests, build pass.
- **Known:** the browser's own Back button switches instantly (Next restores the page without a transition).
- **Note:** the previous entry's commit is `9f673a4`.

### 2026-11-05 23:50 · Single source of truth for mock data (`9f673a4`, `feat/mock-data`)
- **Why:** owner: create `src/lib/mock-data.ts` as the single source of mock data for the dashboard UI until the database exists, with items, collections, item types and the current user; keep it simple, data only, no helper methods.
- **What:** new `src/lib/mock-data.ts` with plain typed data: `currentUser`, `itemTypes` (5 categories), `items` (12 products), `collections` (5). Mapped to this app: items = researched products, item types = categories. The existing demo data was **moved** here rather than duplicated: `demo/fixtures.ts` now builds products and collections from it (adding only supplier quotes, profit scenarios and the as-of date) and `demo.ts` reads the user from it. Data stays fictional (seed spec); the InsightX screenshot informed only the shape, not its numbers (project-overview §9A).
- **Verified:** a snapshot of the demo workspace, user and workspace taken before the change is deep-equal after it (all three identical), so every screen shows the same data. Product data now exists only in `mock-data.ts`. `tsc`, lint, 62/62 tests, build pass.
- **Note:** the previous entry's commit is `9d0b19d`.

### 2026-11-05 23:35 · Phase lifecycle tracking added (`9d0b19d`)
- **Why:** owner: "when next phase start … set as in progress and also set as completed once done".
- **What:** phase checklist now has a legend, *Started* / *Completed* date columns and a "Current phase" line. Rule: a phase is set to 🔄 In progress (with a "Phase N started" entry) when it begins, kept updated step by step, and set to ✅ Completed (with a "Phase N completed" entry) once finished and verified; committed and pushed each time. Phases 0–3 back-filled as ✅ Completed with their dates (sign-off for 1–3 still assumed). The previous push entry's commit is `3f95409`.

### 2026-11-05 23:25 · Pushed all local work to GitHub; push-every-step rule (`3f95409`)
- **Why:** owner: "push every update into the github for version control as well to stay on track".
- **What:** fast-forward push of `feat/idle-sign-out` to `main` (no force): server-component refactor (`df5a8af`), automatic sign-out (`39eb109`), tracking restructure (`be17170`), history ID fix (`58db957`) and this entry. New standing rule: after each committed step, run a secret scan, push to `main`, confirm `origin/main` matches local, and record it here.
- **Checked before push:** no `.env`/key files, no secret patterns in the new changes, no AI attribution lines.

### 2026-11-05 23:10 · Progress tracking restructured (`be17170`)
- **Why:** owner asked for this file to be updated at every step, with a history.
- **What:** split into *Current status* (snapshot), *Phase checklist* and append-only *History*. Back-filled the steps that hadn't been recorded (hydration fix, sign-out lamp reset, single-fade lamp, arrival delay, 1 s pause, GitHub push, history clean-up) and the honest compliance gaps from the CLAUDE.md review.
- **Branch:** `feat/idle-sign-out`.

### 2026-11-05 23:00 · CLAUDE.md compliance review
- **Why:** owner asked whether the CLAUDE.md rules are being followed, since this is a production app.
- **Result:** stack, no-deploy/no-migration rules, audit-first, v2 reference, data honesty, exact money maths and server-side validation are followed. Gaps were recorded under *Known gaps* (no committed E2E/CI, no `server-only` guard, tracker gaps, phase sign-off assumed, unverified a11y, client-only onboarding). Fixing gaps 1–2 needs owner approval for new dev tools.

### 2026-11-05 22:56 · Automatic sign-out on inactivity (`39eb109`, `feat/idle-sign-out`)
- **Why:** owner: "if the browser is idle automatically sign out".
- **What:** `src/lib/idle-policy.ts`: 15 min without activity signs out, with a 60 s warning dialog (countdown, "Stay signed in" focused, "Sign out now"; WCAG 2.2.1). Timestamp-based, so sleep and background tabs resolve correctly. `IdleSignOut` client island in the app shell: pointer, keyboard, wheel, touch and scroll count as activity; during the warning only an explicit choice counts. Activity is shared across tabs, and signing out in one tab signs out the others (`session-signals.ts`). The sign-in screen says why. Dev-only `localStorage` override `ph.debug.idleTimeoutMs` / `ph.debug.idleWarningMs` (ignored in production).
- **Verified:** 7 new unit tests (62 total). Chrome against the owner's dev server with a 20 s / 8 s override: warning at 12 s, mouse movement doesn't dismiss it, "Stay signed in" resets, 25 s of activity never warns, expiry signs out with the notice, activity in tab B keeps tab A signed in, signing out in A signs out B. `tsc`, lint, build pass.
- **Open:** UI convenience only. Auth.js must also expire sessions on the server.

### 2026-11-05 22:41 · Server-component refactor (`df5a8af`, `refactor/server-components`)
- **Why:** owner: "all pages should be SSR and then we bring in client side interactive components" (PRD §8; project-overview: avoid whole-page client components).
- **What:** pages are server components reading `getWorkspace()` (`src/server/workspace-store.ts`, `'use cache'` + `cacheTag("workspace")`). Mutations are Server Actions (`src/server/actions.ts`) that validate with `lib/workspace-actions` and call `updateTag`. Client islands only for: sidebar/drawer, count-up, the two charts, insight dismiss, save form, quote/delete/collection dialogs, calculator, sign-in, onboarding, toasts. No client JS needed for filters (`?status=&category=`), compare (`?ids=`), row links, status changes (server-action forms), CSV export (`/reports/export` route) or "Reset demo data" (Settings). `ui-kit` made server-safe; modal moved to a client module.
- **Behaviour change:** demo changes persist in server memory until "Reset demo data" or a server restart.
- **Verified:** raw server HTML contains page content with no JS; a status form submitted as a plain no-JS POST changed the record; every action in Chrome; CSV 200 download / 400 on empty selection; no overflow at 390 px; no console errors. Found and fixed a leftover client `onSubmit` in AI Insights.

### 2026-11-05 22:30 · Claude attribution removed from history
- **Why:** owner: "dont add claude authorship".
- **What:** 12 commit messages rewritten without the `Co-Authored-By: Claude` line (code identical; IDs changed), force-pushed to `main` with lease. GitHub shows 0 such commits and contributors = `r34sd` only. Saved as a standing preference: no AI attribution in commits or PRs. Old history kept locally under `refs/original/` (can be deleted).

### 2026-11-05 22:10 · Pushed to GitHub (private)
- **Why:** owner: "push the version into the github and make it private".
- **What:** created private repo `r34sd/amazon-sa-product-hunting`; pushed as `main`. Before pushing: secret scan found nothing, the only env file is `.env.example` (placeholders), and the author email is GitHub noreply. Duplicate zips/folders were never committed.

### 2026-11-05 22:01 · Longer pause before the lamp (`fcab300`)
- **Why:** owner: "add bit of more delay".
- **What:** `LAMP_DELAY_MS` 600 → 1000 ms. **Verified:** lamp appears at ~1.1 s, settles at ~1.8 s, hint at ~1.8 s.

### 2026-11-05 21:59 · Lamp lowers into view on arrival (`9a91b12`)
- **Why:** owner: add a little delay on arrival before the lamp loads.
- **What:** `phLampIn` keyframes: hidden (`visibility`) and unclickable during the pause, then the lamp lowers 48 px into place over 900 ms; the hint fades in after. Reduced motion shows it at once. **Verified** frame by frame: never clickable while invisible.

### 2026-11-05 21:53 · Lamp turns on with one smooth fade (`4267b71`)
- **Why:** owner: "the lamp should not blink twice while signed out".
- **What:** the prototype's `lampFlicker` (dips to 0.15 and 0.35 opacity, read as two blinks) replaced by a single 450 ms fade (`lampOn`). Sign-in/sign-out state resets moved to `useLayoutEffect` per Next's preserving-UI-state guide. **Verified:** beam opacity rises monotonically, 0 dips, on a fresh visit and after sign-out; a frame-by-frame film of sign-out showed the lamp never lit.

### 2026-11-05 21:42 · Sign-out no longer leaves the lamp stuck on (`cd948f6`)
- **Why:** owner: after sign-out the animation stayed stuck with the lamp on.
- **Cause:** Next 16 keeps visited pages mounted but hidden (React `<Activity>`), so sign-in returned mid-sign-in (lamp on, "Opening demo…", fade overlay), and the app shell kept its sign-out overlay/timer.
- **What:** reset both when hidden. **Verified:** two full sign-in/sign-out rounds end on a dark sign-in screen.

### 2026-11-05 21:38 · Hydration warning from a browser extension (`36e65fa`)
- **Why:** owner reported a hydration mismatch on `<html>`.
- **Cause:** a Chrome extension adds `crxemulator` attributes before React loads (not app code).
- **What:** `suppressHydrationWarning` on `<html>` only; mismatches inside the app are still reported.

### 2026-11-05 21:31 · Remaining v2 screens on demo data (`d6fb85a`, `feat/remaining-screens`)
- **Why:** owner supplied `Product-Hunting-App-Nextjs.zip` (a separate Next 15 app) and asked to "fit the missing features, don't remove anything".
- **What:** the zip used as a blueprint only; nothing removed; **AliExpress kept**. Added Product Research (URL/ASIN save with validation, filters, table), Product record (field provenance, status, delete with cascade confirmation, quotes, scenario, notes), Collections + detail, Compare (missing/stale visible; best quote per currency, never converted), Suppliers (3 platforms, add-quote dialog with SAR/USD), Profit Calculator (exact BigInt decimals, **editable VAT**), AI Insights (clearly not connected; rule-based example), Reports (CSV with formula-injection protection), Integrations (honest states), Settings. Zip conflicts fixed: Supabase copy, real-looking ASINs/companies, hardcoded 15% VAT in floats.
- **Verified:** 55 unit tests (incl. the prototype's figures SAR 23.62 / 30.5% / 121% / SAR 54.94); every flow in Chrome; no overflow at 390 px; no console errors.

### 2026-11-05 20:24 · Qannas design update (`926e53c`, `feat/qannas-design-update`)
- **Why:** owner supplied `Qannas-Design.zip`; only the v2 HTML changed (transitions).
- **What:** v2 reference updated in `context/references/` (+ `README.txt`). Sign-in: soft dark fade (550 ms), navigate at 1050 ms. Arrival: plain dark fade (650 ms). New sign-out transition: blur/darken (750 ms), then sign-in fades in (600 ms); reduced motion skips it.
- **Verified:** timings, drawer close, reduced motion and console in Chrome.

### 2026-11-05 20:15 · Phase 3: dashboard on demo data (`6797995`, `feat/phase-3-dashboard`)
- **What:** metric cards (count-up), research activity chart (Saved/Quotes, 4W/8W/12W, tooltips), estimated profitability with target-margin slider, research funnel (Approved = "Not tracked yet"), top categories, rule-based sample insights; sample-data notice; empty/partial previews; loading/error routes. Fictional seed-spec fixtures (12 products, 3/4/3/2 statuses, no ASINs, "Demo Supplier A–H", 5 collections, 8 scenarios incl. a loss); every figure computed by `buildDashboard()`; integer halalas; fixed as-of date. Added **Vitest 4.1.12** (5.x needs `@types/node` ≥22).
- **Verified:** 22 unit tests; values match hand calculations; fixed a cut-off chart line and overlapping phone labels during checks.

### 2026-11-05 19:53 · Phase 2: navigation, demo sign-in and onboarding (`de3d227`, `feat/phase-2-navigation`)
- **What:** collapsible sidebar (remembered per browser), mobile drawer (focus trap, Esc, focus return), sign-out, v2 lamp sign-in (demo; nothing sent or stored), 3-step onboarding with validation and step focus. `/` → `/sign-in`.
- **Verified:** scripted Chrome checks of every interaction; reduced motion; no overflow at 390 px. Found and stopped a stale Phase 1 server that had skewed the first test run.

### 2026-11-05 19:42 · Phase 1: design tokens, app shell, shared states (`dbe0ab9`, `feat/phase-1-shell`)
- **What:** v2 tokens/keyframes/reduced motion; AppShell, sidebar, top bar (Sample data badge), page header, state blocks, skeleton, toast, provenance/status labels; placeholder pages; `/design-states` review page. Demo identity per seed spec. Unbuilt actions disabled with explanations.
- **Verified:** screenshots at 1280/1000 px and emulated 390 px.

### 2026-11-05 19:30 · Phase 0: repository audit and fixes (`54044ce`, `1009f27`, `chore/phase-0-baseline`)
- **What:** audit and gap analysis in `context/production/phase-0-audit.md`. Fixed: `.env.example` tracked, lint ignores prototype JS, `agentFeedback` removed (it rewrote `AGENTS.md`), shadcn moved to devDependencies (0 prod audit findings), README run section, baseline committed.
- **Open from audit:** delete duplicate prototype copies and `Untitled` (blocked for Claude; see *Known gaps* 6).

### 2026-11-03 22:01 · Project created (`a85fbfa`)
- Create Next App scaffold (Next 16, React 19, Tailwind 4); shadcn/ui components, documentation kit and v2 prototype added by the owner before Phase 0.
