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
