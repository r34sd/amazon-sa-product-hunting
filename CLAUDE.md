## Mandatory current architecture and production references

Read `context/production/START-HERE.md`, `context/production/architecture.md`, `context/production/security-and-privacy.md`, `context/production/build-phases.md`, `context/production/decisions-and-risks.md`, `context/features/database-spec.md`, `context/features/seed-spec.md`, and `context/PRD.md` before implementation.

**Final stack (owner decision, 2026-11-06): Clerk for authentication and Convex (convex.dev) for the database and backend.** This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references. Where older documents still describe those, follow the stack above and keep their principles (workspace isolation, provenance, exact money, seed safety). The v2 HTML prototype is the final visual reference. Do not deploy Convex functions to production, seed, deploy or publish without approval. Audit existing code before changing it.

# Claude Code instructions
Read `context/project-overview.md`, `context/project-spec.md`, `context/coding-standards.md`, `context/ai-interaction.md`, `context/current-feature.md`, and `context/implementation-roadmap.md`.
Use `context/references/Product Hunting App v2.dc.html` as the approved primary UI reference; older dashboard screenshot is secondary. Implement only the explicitly requested phase. Audit the existing repository first; do not deploy, run production Convex deployments, or connect external services without approval.
