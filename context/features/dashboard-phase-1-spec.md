# Dashboard Phase 1 — Final v2 foundation

**Reference:** `context/references/Product Hunting App v2.dc.html` (primary), `context/project-overview.md`.

## Scope
- Audit existing Next.js App Router, TypeScript, Tailwind and existing auth before editing.
- Create reusable theme tokens: `#0B0B0C` background, `#F6F7F8` text, `#B7E44B` lime, Geist typography; subdued dark panels and borders.
- Implement responsive app shell, header, sample-data banner, breadcrumb/title region, toast and empty/loading/error visual states.
- Prepare UI routes for `/dashboard`, `/research`, `/collections`, `/compare`, `/suppliers`, `/calculator`, `/assistant`, `/reports`, `/settings`, plus sign-in/onboarding screens, adapting paths to existing routes.
- No production data fetching, no backend changes and no deployment in this phase.

## Acceptance
- Layout resembles v2 at desktop, tablet and mobile widths; keyboard/focus/reduced-motion verified.
- All placeholder actions are explicitly demo/disabled; no fabricated live data.
- Existing authentication boundaries are not weakened.
