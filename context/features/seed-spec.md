> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability. **This specification was written for Prisma/Neon/Auth.js:** its schema, migration and adapter details do not apply; a Clerk + Convex version is written at the start of Phase 4.

# Amazon.sa Product Hunting AI App — Seed Data Specification

**Status:** Development/demo specification  
**Stack:** Next.js (App Router), TypeScript, Prisma 7, Neon PostgreSQL, NextAuth/Auth.js  
**Implementation target:** `prisma/seed.ts`  
**Scope:** Local/development and explicitly approved demo databases only

## 1. Overview

Create an idempotent Prisma seed script that populates a **fictional, clearly labeled** Amazon.sa product research workspace. This replaces the generic developer-snippet/command seed examples in the source specification with product hunting, collections, supplier quotes, profitability scenarios, comparisons, and research activity relevant to this application.

The purpose is to test the final v2 UI and full-stack workflows without pretending to have live Amazon.sa, Alibaba, Made-in-China, or AliExpress data.

## 2. Non-negotiable safeguards

- **Never seed production**. Require an explicit `ALLOW_DEMO_SEED=true` flag and check the target database environment/branch. Refuse to run if `NODE_ENV=production` or `DATABASE_ENV=production`; treat environment labels as additional guards, not proof of database identity. Validate an allowlisted development database/branch identifier configured separately before writes.
- Use **Prisma 7** and the project's actual Prisma client initialization and `prisma.config.ts`; inspect the installed version before implementing.
- Use **Neon development branch** only; never run `db push` against production. Apply reviewed migrations through the project's migration workflow before seeding.
- **Never create a universal public demo login with a hardcoded password.** Read `SEED_DEMO_EMAIL` and `SEED_DEMO_PASSWORD` from environment variables, require a strong password, and hash it with the project's chosen password hashing method. If Auth.js uses OAuth-only or magic links, do not create password credentials; create an appropriately configured test account instead.
- Auth.js's `User`, `Account`, `Session`, and `VerificationToken` structures must match the installed adapter/schema. Do not invent fields such as `isPro` unless already defined in the schema.
- Seed records must be isolated to a dedicated **Demo Product Research** organization/workspace and owned by its demo user; apply correct `organizationId`/membership foreign keys.
- Never import or scrape actual marketplace listings as demo data. No fake Amazon reviews, ratings, BSR, sales volumes, ASINs, supplier quotations, or AI citations masquerading as real observations.
- Add `dataOrigin = DEMO` or equivalent where the schema supports it; otherwise include explicit `isDemo` and `sourceType = MANUAL_DEMO` metadata and UI labels. Use placeholder image assets owned by the project or neutral icons, not unlicensed product photos.
- Preserve existing real users and research records. No global `deleteMany`, truncation, reset, or destructive cascade during seed runs.

## 3. Prerequisites and schema alignment

Before writing `prisma/seed.ts`, read:

- `context/PRD.md`
- `context/project-overview.md`
- `context/project-spec.md`
- `context/features/database-spec.md` (Prisma 7 + Neon + NextAuth version)
- `context/coding-standards.md`
- `context/implementation-roadmap.md`
- `context/references/Product Hunting App v2.dc.html` (if present)

Inspect `prisma/schema.prisma`, existing migrations, enums, unique constraints, relations, and the actual Auth.js adapter. The model names below are **conceptual**, not authorization to create new tables or modify production schemas. Map them to the existing schema and report any gaps before implementing.

## 4. Demo user and workspace

### Demo user

| Field | Seed value / rule |
| --- | --- |
| Display name | `Demo Researcher` |
| Email | Environment variable `SEED_DEMO_EMAIL` |
| Password | Environment variable `SEED_DEMO_PASSWORD`, only if Credentials auth is configured |
| Email verification | Only mark verified when the approved development authentication flow requires it |
| Plan | Free/starter only if an existing subscription model supports it |

### Organization/workspace

- Name: `Demo Product Research`
- Marketplace: `amazon.sa`
- Currency: `SAR`
- Time zone: `Asia/Riyadh`
- Membership: demo user is the workspace `OWNER`
- Workspace visibility: private; other users must not access these records

## 5. Demo product research data

Create **12 fictional candidate products** across these categories. Use descriptive names that do not imply actual Amazon listings. Every price and metric is a demonstration estimate, not a live market observation.

| Category | Example fictional candidates | Count |
| --- | --- | ---: |
| Home & Kitchen | Expandable drawer organizer; stackable pantry bins; silicone sink caddy | 3 |
| Automotive | Car seat gap organizer; microfiber detailing kit; trunk storage divider | 3 |
| Travel Accessories | Packing cube set; luggage strap set | 2 |
| Office Products | Adjustable desk cable tray; document sorter | 2 |
| Sports & Outdoors | Reusable water bottle carrier; compact gym towel set | 2 |

Each product should include, where supported by the schema:

- Stable seed key/slug; workspace foreign key; title; category; short description; status; created/updated dates.
- `marketplace = amazon.sa`, `currency = SAR`, `source = MANUAL_DEMO`.
- `amazonUrl = null`, `asin = null` unless an explicitly documented **synthetic, non-Amazon** internal identifier is used.
- A placeholder image path or icon; avoid hotlinking to real listings.
- Estimated selling price and cost inputs as **decimal strings/Prisma.Decimal**, not floating-point money.
- Optional notes, tags, confidence label, and timestamps.

Use a mix of statuses: `DISCOVERED` (3), `RESEARCHING` (4), `SHORTLISTED` (3), `REJECTED` (2), mapped to the actual schema enums.

## 6. Demo collections and product membership

Create these five collections with realistic descriptions and cross-linked products:

| Collection | Purpose | Target products |
| --- | --- | ---: |
| Home Organization Opportunities | Space-saving household candidates | 3 |
| Automotive Accessories | Non-electronic car organization and care | 3 |
| Travel Essentials | Lightweight travel accessories | 2 |
| High-Margin Watchlist | Candidates worth checking further | 4 |
| Supplier Quotes Pending | Products needing verified sourcing | 3 |

Some products may belong to multiple collections. Seed membership join records without duplicates. Mark one or two collections as pinned/favorite only if supported.

## 7. Supplier directory and demo offers

Create three supplier **platform categories**, not fabricated real supplier companies:

- Alibaba
- Made-in-China
- AliExpress

For **six products**, add **one or two fictional manual-demo offers** each, with explicit `DEMO / NOT VERIFIED` labels. Include only fields supported by the schema:

- Platform, product link `null` unless an authentic generic platform URL is used.
- Fictional supplier label (e.g., `Demo Supplier A`), not an invented real company.
- Unit sourcing cost (SAR), minimum order quantity, estimated shipping per unit (SAR), lead time estimate, currency/exchange-rate assumptions if relevant.
- Quote date, manual source type, verification status, and explanatory notes.

Never imply that offers were retrieved from supplier APIs or that supplier availability is current.

## 8. Profitability scenarios

Create **eight deterministic example scenarios** linked to products, using varying prices, sourcing costs, shipping, estimated Amazon fees, optional customs/import costs, and tax assumptions.

Each scenario should store **inputs and assumptions separately from computed outputs**. Use the same pure, tested calculation function as the application; do not hardcode a result that can disagree with the calculator.

Illustrative input example (not a claim about real Amazon.sa fees):

| Input | Example |
| --- | ---: |
| Estimated selling price | SAR 99.00 |
| Sourcing cost per unit | SAR 28.00 |
| Inbound shipping per unit | SAR 9.00 |
| Estimated marketplace fees | SAR 15.00 |
| Packaging/other cost | SAR 4.00 |
| Tax assumptions | Explicitly configurable; no universal VAT shortcut |

The calculator must clearly define whether values are VAT-inclusive or VAT-exclusive, whether seller VAT is recoverable, and how taxes and marketplace fees are handled. Do not treat VAT as automatically equal to a flat deduction from revenue. Use `Decimal` and appropriate rounding rules.

Include scenarios with positive, low, and negative estimated profit to exercise dashboard visual states.

## 9. Product comparisons and saved research

Create:

- **Two comparison groups**: `Home Storage Comparison` (3 products) and `Car Accessories Comparison` (3 products).
- **Six research notes**, clearly written as fictional analyst notes, linked to different products.
- **Four activity events** (product saved, product shortlisted, collection created, comparison updated) only if an activity/audit model exists. Never forge security audit events as though a real user performed them.
- **Three demo AI insights** only if the schema has an AI insight model. Mark them as `DEMO_GENERATED`, cite only seeded inputs, and do not pretend they were generated by a live model.
- **One sample export/report record** only if the model exists; do not create a downloadable report file unless separately requested.

## 10. Dashboard expected demo state

The final v2 dashboard should be able to render from the seeded data:

- 12 researched products, 3 shortlisted products, 5 collections.
- Product research status distribution (3 discovered, 4 researching, 3 shortlisted, 2 rejected).
- Category breakdown, recent products, collection cards, comparison previews, supplier-offer previews.
- Profitability chart based on **stored demo scenarios**, not a fake time-series presented as actual historical sales.
- Grounded demo insights labeled `Sample insight — demo data`.

Dashboard metrics must be **computed from persisted seeded records**, not separately seeded inconsistent counters. If a metric cannot be derived reliably, show a demo placeholder with its limitations.

## 11. Idempotency and implementation

- Create stable unique seed keys or use existing unique composites; use `upsert`/`createMany({ skipDuplicates: true })` only where supported and appropriate.
- A second run must not double products, memberships, offers, or scenarios.
- Scope every lookup and update by workspace/organization and seed identity; do not accidentally overwrite user-edited non-demo records.
- Seed in dependency order: user → workspace → membership → products → collections/memberships → supplier directory/offers → scenarios → comparisons → notes/insights/activity.
- Use transactions where appropriate, with a bounded number of writes and clear errors.
- Keep fixture data in `prisma/seed-data/` if the script grows large.
- Configure Prisma 7 seed execution in the project's supported `prisma.config.ts`/package scripts, checking the installed version's official documentation.
- Never print credentials, database URLs, session tokens, or secrets to the console.

## 12. Environment and execution

Document a safe local `.env.example` without real secrets:

```dotenv
DATABASE_URL="<neon-development-connection-string>"
DATABASE_ENV="development"
ALLOW_DEMO_SEED="false"
SEED_DEMO_EMAIL=""
SEED_DEMO_PASSWORD=""
SEED_ALLOWED_DATABASE_ID=""
```

`SEED_ALLOWED_DATABASE_ID` is an illustrative guard: implement an actual verifiable comparison against the configured development target rather than trusting a self-declared string. Never commit `.env` files.

Once reviewed and configured, use the **installed Prisma 7-supported** seed command, commonly `npx prisma db seed`. Do not run it until the user approves the target database and seed operation.

## 13. Acceptance criteria

1. The seed script refuses to run against production or without explicit development authorization.
2. Original user data is preserved; only dedicated demo records are inserted/updated.
3. The script can run twice without duplicate records.
4. The demo user can authenticate using the project's configured Auth.js provider, if login is in scope.
5. All seeded records belong to the demo workspace, and server-side authorization prevents access from another workspace.
6. Counts and statuses match the demo dashboard requirements.
7. Financial values are stored as decimals and outputs agree with tested calculator logic.
8. Every marketplace and supplier figure is clearly marked fictional, estimated, or manually entered.
9. The seed works with the **actual Prisma schema**, migrations, and Auth.js adapter, not assumed model names.
10. Automated checks cover idempotency, workspace isolation, safety guards, and representative calculator scenarios.

## 14. Claude Code / Codex implementation instruction

> Read `context/PRD.md`, `context/project-overview.md`, `context/features/database-spec.md`, `prisma/schema.prisma`, and this seed specification. First audit the existing schema and Auth.js provider setup. Report any missing tables, relations, unique constraints, or schema mismatches. Do not switch to Supabase. Implement a safe, idempotent development-only Prisma 7 seed script for the fictional Amazon.sa research demo, using Neon development branch and the actual schema. Never create hardcoded demo passwords or real-looking marketplace data. Do not run migrations, seeds, or change a database without my approval. Provide a dry-run plan and verification commands first.

---

**Source preservation:** The uploaded generic `seed-spec.md` remains unchanged. This is a separate Amazon.sa-specific adaptation.
