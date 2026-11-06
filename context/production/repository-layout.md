> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Suggested Repository Layout

```text
amazon-sa-product-hunting/
├── AGENTS.md
├── CLAUDE.md
├── .env.example
├── context/
│   ├── PRD.md
│   ├── project-overview.md
│   ├── project-spec.md
│   ├── features/
│   │   ├── database-spec.md
│   │   ├── seed-spec.md
│   │   └── dashboard-phase-{1,2,3}-spec.md
│   ├── production/
│   └── references/Product Hunting App v2.dc.html
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   └── api/
│   ├── components/{ui,layout,dashboard,products,suppliers}/
│   ├── features/{auth,workspaces,products,collections,suppliers,finance,ai,exports}/
│   ├── lib/{auth,db,validation,security}/
│   └── types/
├── tests/{unit,integration,e2e}/
└── .github/workflows/
```

This is a proposed target structure, **not existing implementation**. Match existing repo conventions after audit.
