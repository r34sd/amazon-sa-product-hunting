> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Authentication and multi-tenant workspaces

## Selected stack
Auth.js / NextAuth, Prisma 7 and Neon PostgreSQL. Provider choice (credentials vs OAuth), email service, password reset and email verification are implementation decisions, not features supplied automatically by Auth.js.

## Requirements
- Sign-in, sign-out, protected routes, onboarding and session expiration behavior.
- Workspace creation and owner membership must be atomic.
- Roles: OWNER and MEMBER initially; viewer role later if needed.
- Every server action, API route and database read/write must check workspace membership and record ownership.
- Never trust workspace IDs, role claims or price values from the client without server validation.
- Session cookies: secure in production, HttpOnly where appropriate, SameSite and CSRF protections according to Auth.js guidance.
- Rate limit auth and expensive AI operations; secrets stay server-side.
- Invitations, audit events, account deletion and retention must be specified before enabling multi-user launch.

## Tests
- Unauthenticated requests denied.
- User A cannot read/update/delete user B workspace records even with known IDs.
- Role downgrade invalidates forbidden actions.
- Expired sessions fail safely; retries do not duplicate workspace creation.
