> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Testing Plan and Acceptance Criteria

## Test layers
- **Unit:** money arithmetic with Decimal; SAR formatting; VAT and fee assumptions; data provenance labels; validation.
- **Integration:** Prisma queries against isolated test Neon branch; Auth.js session handling; membership and role checks; transaction rollback.
- **E2E (Playwright):** login → workspace → add product → save collection → supplier quote → scenario → compare → export.
- **Accessibility:** keyboard navigation, focus states, contrast, drawer escape/focus trap, reduced motion, responsive viewport.
- **Security:** unauthorized access, cross-tenant IDs, malicious URL, XSS strings, CSV formula payloads, rate limits, prompt injection.
- **Operations:** failed API, network timeouts, backups and restore, migration rollback strategy, monitoring alerts.

## MVP acceptance
- Users can create and access their own workspace; another workspace cannot access their data.
- Research records, collections and supplier offers persist across sessions.
- Estimates are deterministic and show their inputs, currency, assumptions and source labels.
- Demo data is unmistakably fictional and never presented as live marketplace data.
- AI features (when enabled) cite approved sources and never fabricate access.
- Export contains only authorized workspace records.
- `npm run lint`, type check, tests and production build pass in CI.
- No production data or secrets used in local/test environments.

## Definition of done for each feature
PRD acceptance criteria met; code reviewed; tests added; authorization verified; accessible UI; error and empty states; observability; documentation updated; demo evidence recorded.
