# START HERE — Production Documentation Bundle

This bundle collects the user's existing design and planning files and adds **production implementation specifications**. **It is not a completed, runnable production application.** No Neon database, Auth.js provider, marketplace API, deployment, or security testing has been performed by this package.

## Authority order when documents disagree
1. Explicit latest user decision: **Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js**.
2. `context/production/decisions-and-risks.md`, `architecture.md`, `security-and-privacy.md`.
3. `context/features/database-spec.md` and `seed-spec.md`.
4. `MASTER-PRD.md` and `context/PRD.md` (identical current master), then `project-overview.md` and `project-spec.md` for supplementary scope; **legacy Supabase references are superseded**.
5. `context/references/Product Hunting App v2.dc.html` for approved visual design.
6. Dashboard phase specs for incremental UI work.

## Use with Claude Code or Codex
Read `CLAUDE.md` or `AGENTS.md`, the PRD, architecture, database, seed and phase specs. First audit existing code and propose a gap analysis. **Do not migrate data, create remote resources, seed, publish or deploy without approval.**

## Existing vs new
Historical documents and source prototype are preserved as references; database/seed originals are in `context/archive/`. The `context/production/` documents are new planning material. A developer must still implement, test and deploy the software.
