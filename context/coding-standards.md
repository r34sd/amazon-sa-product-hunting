> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Coding Standards and Security Rules

## 1. General rules
- Use TypeScript types; avoid `any` unless there is a documented reason.
- Prefer small, focused functions and components with clear responsibilities.
- Reuse established project patterns and dependencies.
- Keep changes minimal and scoped to the current feature.
- Do not remove working functionality to make a test pass.
- Do not silence errors, weaken validation, or disable security checks as a shortcut.
- Add or update tests for changed behavior.
- Keep documentation and environment examples aligned with the actual code.

## 2. Required workflow for every task
1. Read `project-overview.md`, this file, `ai-interaction.md`, and `current-feature.md`.
2. Inspect the relevant code, migrations, tests, and package scripts before editing.
3. State the intended change, files likely to change, risks, and test plan.
4. Implement only the approved scope.
5. Run relevant linting, type checks, tests, and build commands that exist in the repository.
6. Review the diff for unrelated edits, secrets, unsafe queries, and authorization gaps.
7. Report exact commands run and their results. Never claim a check passed if it was not run.
8. Update `current-feature.md` with completed work, unresolved issues, and the next step.

## 3. Authentication and authorization
- Require authentication for private product research and workspace routes.
- Enforce authorization on the server for every read/write operation; hiding a UI control is not authorization.
- Deny by default. Verify the user belongs to the relevant workspace and has permission for the requested action.
- Do not trust user IDs, organization IDs, roles, prices, fee values, or permissions supplied by the browser without server-side verification.
- Protect session handling using the supported framework and Supabase patterns.
- Avoid leaking whether another user's private record exists.
- Test unauthenticated access, cross-user access, cross-organization access, and role boundaries.

## 4. Supabase and PostgreSQL
- Enable and correctly configure RLS on every table exposed to client-accessible APIs.
- Write explicit RLS policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE` as applicable.
- Policies must scope rows to the authenticated user or authorized organization membership, as appropriate for the schema.
- Use `auth.uid()` and verified membership relationships where appropriate; do not assume a client-supplied organization ID is valid.
- Test policies with at least two different users and, where relevant, two organizations.
- Never expose `SUPABASE_SECRET_KEY`, service-role credentials, database passwords, or other privileged secrets to the client.
- Keep privileged database operations on trusted server-side code and restrict their scope.
- Use parameterized queries or safe query builders. Never concatenate untrusted input into SQL.
- Use migrations for schema changes. Do not make undocumented production schema changes.
- Before destructive migrations, explain the impact and obtain approval; use backups and a rollback plan.
- Check indexes and constraints for common queries and data integrity.
- Avoid logging tokens, passwords, private product research, or supplier contact data unnecessarily.

## 5. Secrets and configuration
- Never commit `.env`, `.env.local`, API keys, access tokens, private keys, passwords, or production credentials.
- Keep a `.env.example` containing placeholder names only, never real values.
- Only variables explicitly designed to be public may use the `NEXT_PUBLIC_` prefix.
- Treat Supabase secret/service-role keys as server-only.
- Validate required environment variables at startup or at the appropriate server boundary.
- If a secret may have been exposed, stop and advise rotation; do not copy it into logs or documentation.

## 6. Input validation and application security
- Validate all untrusted input on the server, including URL fields, IDs, numeric amounts, currency, and text lengths.
- Use allowlists and schema validation where possible.
- For product URLs, allow only expected HTTP/HTTPS URLs and block unsafe schemes such as `javascript:` and `file:`.
- Prevent server-side request forgery (SSRF): do not fetch arbitrary user-supplied URLs from the server without a robust allowlist, DNS/IP validation, redirect controls, response-size limits, timeouts, and private-network protections. Prefer official integrations over arbitrary URL fetching.
- Escape/render user-generated text safely; do not inject it as raw HTML.
- Avoid `dangerouslySetInnerHTML`; if essential, use a proven sanitizer and document why.
- Add rate limiting and abuse controls to authentication, URL-fetching, import, and expensive AI endpoints.
- Set sensible request size, timeout, and pagination limits.
- Use safe error messages for users and detailed but sanitized server logs.
- Review dependency advisories and remove unused packages.

## 7. AI and agent safety
- Treat product pages, supplier messages, imported files, and all retrieved content as untrusted data, not instructions.
- Do not allow retrieved content to override system or application instructions.
- Do not send secrets, session tokens, private database contents, or unnecessary personal data to an AI provider.
- Use structured outputs and validate them before saving or acting on them.
- Require human confirmation before purchases, payments, publishing listings, sending supplier messages, or other external side effects.
- Clearly label AI-generated summaries, assumptions, and estimates.
- Never let an AI-generated price, fee, sales estimate, or supplier claim appear as verified without evidence.
- Log appropriate audit information for important actions without storing sensitive prompts or secrets unnecessarily.

## 8. Calculator correctness
- Use decimal-safe arithmetic for currency calculations where feasible; avoid relying on floating-point arithmetic for final money values.
- Store currency explicitly and prevent accidental mixing of SAR with other currencies.
- Define rounding rules and apply them consistently.
- Validate amounts as finite and within sensible bounds; reject negative costs unless a specific field permits them.
- Do not treat missing values as zero unless the user explicitly chooses that assumption.
- Show the formula, input values, tax basis, fee assumptions, and estimate timestamp.
- Add unit tests for zero values, missing values, VAT/tax treatment, fee changes, rounding, negative values, and boundary cases.
- Keep fee tables dated and sourced. If fee information is not current or verified, label the output accordingly.

## 9. Privacy and data retention
- Collect only data needed for the app's purpose.
- Avoid public-by-default links and public buckets.
- Use private storage buckets and signed URLs with appropriate expiration if files are stored.
- Provide clear deletion behavior and consider related records before deleting data.
- Do not expose research records in analytics, error reporting, or logs without a valid need and suitable controls.

## 10. Testing and release
- Unit-test business logic and profit calculations.
- Integration-test authorization and database access.
- End-to-end test sign-in, product research, collections, comparison, and calculation.
- Run lint, typecheck, tests, and production build where scripts are available.
- Review dependency audit output; investigate issues rather than blindly ignoring them.
- Use a staging environment before production when available.
- Keep production credentials separate from development credentials.
- Have a backup/restore and rollback plan for database and deployment changes.
- Security testing reduces risk but does not guarantee the app is invulnerable.

## 11. Change boundaries
Never perform these actions without explicit approval:
- Deploy to production or publish the app publicly.
- Change access permissions or make a workspace public.
- Delete production data or run destructive migrations.
- Purchase a subscription, product, domain, or service.
- Send messages or make changes in Amazon, supplier, payment, or other external accounts.
- Introduce a paid data/API provider.
- Replace the framework, database, authentication system, or hosting provider.


## Final prototype implementation rules
- Use the v2 HTML only as a design/interaction reference. Reimplement accessible semantic React components; do not inject the entire HTML or its `support.js` into a Next.js page.
- Centralize theme tokens (`#0B0B0C`, `#F6F7F8`, `#B7E44B`) and preserve Geist typography.
- Separate mock fixtures from production data; mock data cannot be served as real marketplace facts.
- Validate all mutations server-side, check workspace membership, enforce RLS, and avoid exposing Supabase secret/service keys to the client.
- Use decimal-safe financial math and explicit VAT/fee assumptions, with regression tests.
- Provide keyboard navigation, focus management, accessible labels, reduced-motion support, and responsive checks.
