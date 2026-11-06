> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Deployment, Environments and Operations

## Environments
Local, preview/test, staging (recommended) and production. Each environment uses distinct Neon branches/databases, Auth.js secrets, OAuth credentials and AI keys. No development or seed script may target production.

## Deployment procedure (requires explicit approval)
1. Choose hosting and region; document domain, DNS, TLS and data residency.
2. Configure secret manager; verify production `DATABASE_URL`, migration connection and `AUTH_SECRET` are server-only.
3. Apply **reviewed Prisma migrations** to staging, verify schema and smoke tests.
4. Run lint, TypeScript, unit, integration, E2E and security checks.
5. Validate backups, retention, restore and incident contacts.
6. Review observability, structured redacted logs, alerting and API/AI budgets.
7. Obtain explicit production approval; apply migrations and deploy with rollback plan.
8. Post-release smoke tests, monitor errors and usage; document release.

## CI/CD
PR checks: dependency install from lockfile → lint → typecheck → unit tests → build; integration/E2E against isolated test branch. Migrations are never silently applied to production from unreviewed pull requests. No `prisma db push` for production.

## Reliability
Use timeouts, bounded retries, circuit breaking for external APIs, job deduplication, safe export cleanup, and uptime/error metrics. Establish recovery time/recovery point targets before launch.
