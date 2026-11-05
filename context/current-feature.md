> **2026-11-05 architecture update:** This document may contain historical Supabase references. For new implementation, the confirmed stack is **Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js**. Follow `context/production/START-HERE.md` and `context/features/database-spec.md` on conflicts. Historical text is retained for traceability.

# Current feature and delivery status

- **Current stage:** Final UI design supplied; requirements aligned; implementation not verified.
- **Primary reference:** `context/references/Product Hunting App v2.dc.html`.
- **Next phase:** Phase 0 repository audit, then Phase 1 design-system and shell.
- **Dashboard MD files:** Retained as implementation work packages; they are not runtime dependencies.
- **Do not claim complete:** Supabase auth/RLS, product persistence, marketplace integrations, financial accuracy, AI citations, exports or deployment until individually implemented and tested.

## Phase checklist
- [x] 0. Audit existing repository, versions, schema, auth and tests (2026-11-05, see `context/production/phase-0-audit.md`; awaiting owner review)
  - Fixed: R1 `.env.example` tracked, R2 lint ignores prototype JS (lint passes), R5 `agentFeedback` removed, R7 shadcn moved to devDependencies (0 prod audit findings), R9 README run section, R10 baseline committed on `chore/phase-0-baseline`.
  - Open: R3/R4 delete duplicate prototype copies (`design/`, `Product Hunting App prototype/` + `.zip`) and `Untitled`, which needs owner action because deletion was blocked by the permission system. R8 fix sits in the uncommitted `globals.css` draft pending Phase 1 approval. R6 is handled in Phase 2.
- [x] 1. Implement design tokens and responsive app shell (2026-11-05, branch `feat/phase-1-shell`; awaiting owner review)
  - Built: v2 tokens/keyframes/reduced-motion in `globals.css`; `AppShell`, `SidebarNav` (desktop ≥900px), `TopBar` (Sample data badge, workspace pill ≥1100px), `PageHeader`, `StateBlock` (empty/permission/error/upcoming), `LoadingSkeleton`, `Toast` + `useToast` (Motion, reduced-motion aware), `ProvenanceBadge`, `StatusPill`; placeholder pages for all 10 nav routes plus `/sign-in` and `/onboarding`; `/` redirects to `/dashboard`; `/design-states` review page (not in nav).
  - Demo identity uses the seed-spec names ("Demo Product Research", "Demo Researcher"). Search, Add product, Sign out and the mobile menu are visible but disabled with explanations.
  - Verified: `tsc`, `npm run lint`, `npm run build` pass (15 static routes). Screenshots at 1280/1000px, and at 390px through DevTools device emulation: no horizontal overflow on the 6 routes checked.
  - Not verified by hand: screen-reader announcement of the toast; keyboard pass in a real browser; reduced-motion emulation (handled in CSS and Motion but not observed).
  - Known Phase 1 limitation: below 900px there is no navigation yet (drawer = Phase 2).
- [x] 2. Build navigation, auth and onboarding screens (2026-11-05, branch `feat/phase-2-navigation`, **front-end prototype only**; awaiting owner review)
  - Built: desktop sidebar collapse (220px ↔ 64px icon rail, remembered per browser in localStorage with guarded access); mobile drawer below 900px (Base UI Dialog with focus trap, Esc, focus return, closes on navigation or when widened to desktop); sign-out link (demo: returns to sign-in); v2 lamp sign-in (pull cord, card is `inert` until the light is on, flare, then a lime arrival fade on the dashboard; reduced motion skips straight to the dashboard); 3-step onboarding (Account → Workspace → First product) with on-page validation and focus moved to each step heading. `/` now redirects to `/sign-in`.
  - Honesty: sign-in and onboarding are labelled demo, nothing typed is sent or stored, "Forgot password?" is disabled, Supabase wording removed.
  - Verified: `tsc`, `npm run lint`, `npm run build` pass. Scripted Chrome checks passed: lamp toggles `inert`; sign-in reaches `/dashboard`; collapse persists across reload; drawer opens with focus inside, Esc closes it and returns focus to the menu button; drawer link navigates and closes; onboarding errors and step focus work; reduced-motion sign-in skips the animation; no horizontal overflow at 390px on `/sign-in`, `/onboarding`, `/dashboard`. No console errors or warnings.
  - Not verified: screen-reader announcements, a manual keyboard pass in a real browser.
  - Not real yet: authentication, sessions and workspaces need Auth.js + Prisma + Neon (owner approval of providers and database).
- [x] 3. Build dashboard and sample-data/empty states (2026-11-05, branch `feat/phase-3-dashboard`, **demo data**; awaiting owner review)
  - Built: v2 dashboard with 4 metric cards (count-up; Shortlisted highlighted), Research activity chart (Saved/Quotes, 4W/8W/12W, hover/focus tooltips, beacon), Estimated profitability bars with target-margin slider and "n of m meet target", Research funnel (current counts; Approved shown as "Not tracked yet"), Top categories, rule-based sample insights (dismiss/restore). Sample-data notice on the page. Empty and partial-data previews on `/design-states`. `loading.tsx` and `error.tsx` for the dashboard.
  - Data: fictional workspace in `src/lib/demo/fixtures.ts` following seed-spec (12 products, 3/4/3/2 statuses, 5 categories, 8 "Demo Supplier" quotes, 5 collections, 8 scenarios incl. a loss; no ASINs). Every figure is computed by `buildDashboard()` in `src/lib/dashboard.ts`; money in integer halalas; fixed "as of" date 2026-11-04.
  - Assumptions shown in the UI: selling price assumed excl. VAT; fees illustrative; margin = (price − cost) ÷ price. The real calculator (VAT basis, fee schedules, ROI, break-even) is still the calculator phase.
  - Added dev dependency **Vitest 4.1.12** (5.x needs `@types/node` ≥22; the project pins ^20) and `npm test`. 22 unit tests: formatting, scenario maths (profit, loss, zero price), fixture rules, every dashboard aggregate, empty and partial data.
  - Verified: `tsc`, `npm run lint`, `npm test` (22/22), `npm run build` pass. Chrome checks: metric values, slider (15% → 3 of 8, 25% → 2 of 8), series/range toggles, week and bar tooltips on mouse hover (including the loss bar), insight dismiss/restore, reduced motion shows final numbers immediately, no horizontal overflow at 390px, empty/partial previews render, no console errors. Fixed during checks: line draw cut short in the 12W view (switched to clip reveal) and overlapping week labels on phones.
  - Not verified: screen-reader pass; keyboard focus tooltips in a real browser (headless Chrome doesn't fire focus events in a background tab).
  - Not wired yet: metric cards, bars, funnel and categories don't link anywhere until research and collections exist (the spec says to link only implemented pages).
- [x] Design update (2026-11-05, branch `feat/qannas-design-update`): owner supplied `Qannas-Design.zip`. Only `Product Hunting App v2.dc.html` changed (now in `context/references/`, with its `README.txt`); v1, `support.js` and uploads are byte-identical. Changes were transitions only, and all are applied:
  - Sign-in: the scaling lime flare is replaced by a soft full-screen dark fade with a faint lime glow (550ms); navigate at 1050ms (was 1500ms).
  - Arrival: a plain dark fade-in (650ms) instead of the lime burst.
  - New sign-out transition: blur and darken (750ms), navigate at 800ms, sign-in page fades in (600ms). Works from the sidebar and the mobile drawer; reduced motion skips it; "Signing out…" is announced.
  - Verified: `tsc`, lint, 22 tests and build pass; Chrome checks of timings, drawer close, reduced motion and console (no errors).
- [x] Remaining v2 screens on demo data (2026-11-05, branch `feat/remaining-screens`). Owner supplied `Product-Hunting-App-Nextjs.zip` (a separate Next 15 app) and asked to "fit the missing features, don't remove anything". The zip was used as a blueprint only; nothing existing was removed, and **AliExpress is kept** (PRD).
  - Added: Product Research (save URL/ASIN with validation, status and category filters, table), Product record (field-by-field provenance, status buttons, delete with cascade confirmation, quotes, scenario breakdown, notes), Collections + detail (create collection), Compare (pick up to 3; missing/stale shown; best quote per currency, never converted), Suppliers (Alibaba / Made-in-China / AliExpress cards, quotes table, add-quote dialog with SAR/USD), Profit Calculator, AI Insights (assistant clearly not connected; example answer built by rules from demo records), Reports (real CSV download), Integrations (honest states, no "Connected"), Settings (read-only, real release notes). "+ Add product" in the header now opens Product Research.
  - Shared demo store (`WorkspaceProvider`) so saves, status changes, quotes, deletes and new collections show across pages, including the dashboard, until refresh. Mutations are pure functions in `src/lib/workspace-actions.ts`, ready to move server-side.
  - Deliberate differences from the zip: fictional seed-spec data (no ASINs or real company names; rating/reviews/rank Missing); no Supabase copy; calculator on exact BigInt decimals with **VAT as an editable input** (zip hardcoded 15% in floats); CSV export actually downloads with formula-injection protection; dialogs use Base UI (focus trap, Esc, focus return).
  - Tests: 55 unit tests (ASIN parsing, calculator incl. the prototype's figures SAR 23.62 / 30.5% / 121% / SAR 54.94, CSV escaping, export, workspace actions).
  - Verified: `tsc`, lint, 55/55 tests, build (detail routes partially prerendered; sidebar active state streams via Suspense). Chrome: every flow above, CSV contents, unknown-id states, no overflow at 390px on all 11 new routes, no console errors.
  - Still demo-only: nothing persists (refresh resets), no real sign-in, search disabled, adding products to collections not built, AI not connected.
- [ ] 4. Implement authenticated workspaces and RLS
- [ ] 5. Implement research records and collections
- [ ] 6. Implement supplier quotes and comparison
- [ ] 7. Implement tested profit scenarios
- [ ] 8. Add evidence-grounded AI and CSV export
- [ ] 9. Security review, end-to-end tests and private deployment approval
