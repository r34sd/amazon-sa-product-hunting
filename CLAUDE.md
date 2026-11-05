## Mandatory current architecture and production references

Read `context/production/START-HERE.md`, `context/production/architecture.md`, `context/production/security-and-privacy.md`, `context/production/build-phases.md`, `context/features/database-spec.md`, `context/features/seed-spec.md`, and `context/PRD.md` before implementation. The confirmed stack is **Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js**, not Supabase. The v2 HTML prototype is the final visual reference. Do not run remote migrations, seed, deploy or publish without approval. Audit existing code before changing it.

# Claude Code instructions
Read `context/project-overview.md`, `context/project-spec.md`, `context/coding-standards.md`, `context/ai-interaction.md`, `context/current-feature.md`, and `context/implementation-roadmap.md`.
Use `context/references/Product Hunting App v2.dc.html` as the approved primary UI reference; older dashboard screenshot is secondary. Implement only the explicitly requested phase. Audit the existing repository first; do not deploy, migrate, or connect external services without approval.
