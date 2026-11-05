> **2026-11-05 architecture update:** This document may contain historical Supabase references. For new implementation, the confirmed stack is **Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js**. Follow `context/production/START-HERE.md` and `context/features/database-spec.md` on conflicts. Historical text is retained for traceability.

# Current feature and delivery status

- **Current stage:** Final UI design supplied; requirements aligned; implementation not verified.
- **Primary reference:** `context/references/Product Hunting App v2.dc.html`.
- **Next phase:** Phase 0 repository audit, then Phase 1 design-system and shell.
- **Dashboard MD files:** Retained as implementation work packages; they are not runtime dependencies.
- **Do not claim complete:** Supabase auth/RLS, product persistence, marketplace integrations, financial accuracy, AI citations, exports or deployment until individually implemented and tested.

## Phase checklist
- [x] 0. Audit existing repository, versions, schema, auth and tests (2026-11-05, see `context/production/phase-0-audit.md`; awaiting owner review)
- [ ] 1. Implement design tokens and responsive app shell
- [ ] 2. Build navigation, auth and onboarding screens
- [ ] 3. Build dashboard and sample-data/empty states
- [ ] 4. Implement authenticated workspaces and RLS
- [ ] 5. Implement research records and collections
- [ ] 6. Implement supplier quotes and comparison
- [ ] 7. Implement tested profit scenarios
- [ ] 8. Add evidence-grounded AI and CSV export
- [ ] 9. Security review, end-to-end tests and private deployment approval
