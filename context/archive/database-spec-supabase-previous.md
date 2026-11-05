# Amazon.sa Product Hunting AI App — Database Specification

**Status:** Proposed implementation specification — repository audit and owner approval required before schema changes  
**Source template:** `database-spec.md` (preserved unchanged)  
**Primary references:** `context/PRD.md`, `context/project-overview.md`, `context/project-spec.md`, `context/coding-standards.md`, `context/implementation-roadmap.md`

## Overview

Build a secure, multi-tenant PostgreSQL data layer for the **Amazon.sa Product Hunting AI App**, supporting private workspaces, Amazon.sa product research, collections, product comparisons, supplier offers (Alibaba, Made-in-China, AliExpress), SAR profitability scenarios, evidence-backed AI insights, and authorized exports.

**Architecture decision:** The established project baseline is **Supabase PostgreSQL + Supabase Auth + Row Level Security (RLS)**, not Neon + NextAuth. **Do not replace the current stack** or introduce Prisma solely because the original generic template requests Prisma + Neon. Prisma is optional and needs an explicit compatibility and migration decision. Never create duplicate authentication systems.

## Requirements

### 1. Audit existing database before changing anything

- Inspect the actual Next.js repository, `.env.example` (never reveal secrets), Supabase project configuration, existing migrations, database access layer, and any existing Prisma schema.
- Inventory existing tables and relationships, particularly `profiles`, `organizations`, `organization_members`, `marketplaces`, and the `public.handle_new_user()` trigger.
- Compare current tables with the master PRD and identify missing entities, conflicting constraints, legacy seed data, and potential data-loss risks.
- Produce an audit and proposed migration plan; **do not execute migrations, reset data, or alter live infrastructure without approval**.

### 2. PostgreSQL and authentication

- Use **Supabase PostgreSQL** for development and production, with separate projects or equivalent isolated environments and distinct credentials.
- Use **Supabase Auth** as the sole authentication authority; link app profiles to `auth.users.id` using UUIDs.
- Use `organizations` as tenant/workspace boundaries and `organization_members` for membership and roles (`owner`, `admin`, `member`, `viewer` only if enabled by the PRD and approved).
- The existing signup trigger may create a profile, workspace, and owner membership; audit its idempotency, permissions, error handling, and `search_path` before changing it.
- **Do not create NextAuth `Account`, `Session`, or `VerificationToken` tables** unless the owner explicitly approves migrating authentication away from Supabase Auth.

### 3. Proposed domain entities (adapt names to existing schema)

| Area | Proposed entities | Minimum data / relationships |
|---|---|---|
| Identity | `profiles`, `organizations`, `organization_members` | Auth user ID, workspace ownership, role, timestamps |
| Marketplace | `marketplaces` | Marketplace code such as `amazon.sa`, currency `SAR` |
| Research | `products` or `research_products` | Organization ID, marketplace, ASIN, Amazon URL, title, category, research status, notes, source and timestamps |
| Collections | `collections`, `collection_products` | Organization ID, collection metadata, product membership, unique membership pair |
| Research evidence | `product_sources` or `research_evidence` | Product ID, field/source URL, source type, capture time, provenance, confidence or verification status |
| Suppliers | `suppliers`, `supplier_offers` | Organization/product links, platform, supplier URL, quote date, currency, MOQ, unit price, lead time, shipping and notes |
| Profitability | `profit_scenarios` | Product/workspace ID, named assumptions, money inputs, calculated output snapshot, calculation version, timestamp |
| Comparison | `comparison_sets`, `comparison_items` | Workspace-owned named comparisons, selected product IDs, optional scenario IDs |
| AI (later phase) | `ai_insights`, `ai_insight_evidence` | Workspace/product link, model/version, grounded summary, evidence references, generated time |
| Operations | `audit_events`, `export_jobs` (if needed) | Actor, workspace, event type, authorized export metadata and timestamps |

Do not assume every entity needs a new table. Reuse or extend existing tables when their constraints and relationships support the requirements. Design a minimal MVP schema first; defer P1/P2 tables until their feature phase.

### 4. Data correctness and provenance

- Separate **user-entered**, **estimated**, **verified**, **stale**, and **missing** values. Store source URLs, observation dates, and verification metadata where relevant.
- Do not fabricate live Amazon prices, demand, sales rankings, supplier quotes, marketplace fees, or tax rates. Prototype dummy data must never be mistaken for verified production data.
- Store money with `numeric`/decimal-safe precision and an explicit currency; never use floating-point types for monetary values.
- Store supplier quotes in their original currency and record any conversion rate, rate source, and timestamp when conversion is used.
- Persist profitability **inputs, assumptions, output snapshots, and calculation version** so results are reproducible; distinguish estimated VAT, fees, shipping, and other costs.
- Use explicit UTC timestamps and appropriate uniqueness/check constraints (e.g. nonnegative quantities, valid status values, and tenant-scoped uniqueness).

### 5. Multi-tenant security and Row Level Security

- Enable and test **RLS on every tenant-owned table**; enforce access through active organization membership and appropriate roles.
- Include `organization_id` directly on tenant-owned records where practical, or provide a safe, unambiguous ownership path; reject cross-organization foreign-key references.
- Enforce authorization on server actions, route handlers, exports, and storage access as well as in RLS. Never trust client-supplied organization IDs alone.
- Use the Supabase publishable/anon key only in approved client contexts; keep secret/service-role credentials strictly server-side and never expose them in browser bundles or logs.
- Test negative cases: an unrelated user cannot list, read, insert, update, delete, compare, or export another organization's records.
- Review `SECURITY DEFINER` functions, trigger permissions, membership escalation, and SQL injection risks. Restrict privileged functions and set a safe search path.

### 6. Indexes, constraints, and deletion behavior

- Index tenant IDs and common filters: `(organization_id, created_at)`, product research status, marketplace/ASIN, collection membership, supplier-offer product/date, and scenario product/date as justified by queries.
- Use foreign keys and unique constraints for membership, collection-product pairs, and other join records.
- Apply **cascade deletion only to clearly dependent join/child records**. Prefer restricted deletion or documented archive/soft-delete rules for financial scenarios, research evidence, and audit records; never blindly cascade an organization deletion across critical data.
- Define retention and backup/recovery expectations before production use.

### 7. Migration workflow

- Maintain versioned SQL migrations in `supabase/migrations/` as the **single source of truth** for Supabase-managed schema and RLS.
- Make schema changes in a development environment first; review migration SQL and backfill plans before applying to staging/production.
- Never use destructive reset commands or direct schema pushes against production.
- Do not run parallel Prisma migrations and Supabase migrations against the same objects without an explicitly approved ownership strategy.
- Provide migration verification steps, test fixtures, rollback/restore approach, and a summary of any destructive changes.

### 8. Prisma 7 / Neon / NextAuth compatibility note

The uploaded generic template specifically requests **Prisma 7 + Neon PostgreSQL + NextAuth**. That is **not the approved baseline for this application**. If the owner later elects to adopt those technologies:

1. Document why they are needed and their impact on Supabase Auth, existing triggers, RLS, database migrations, and deployment.
2. Choose one authentication authority and one schema migration owner; do not mix auth session models or migration histories inadvertently.
3. Consult current official Prisma documentation and its Prisma 7 upgrade guide before implementation:
   - https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-7
   - https://www.prisma.io/docs/getting-started/prisma-orm/quickstart/prisma-postgres
4. Preserve PostgreSQL RLS guarantees and test the actual connection/identity context; an ORM does **not** replace tenant authorization.
5. Require explicit owner approval before any database-provider or auth-provider migration.

## Implementation order

1. **Phase 0 — Audit:** inventory existing schema, Supabase auth, triggers, policies, migrations, and code access patterns; identify gaps.
2. **Data foundation:** implement/verify profiles, organizations, memberships, marketplace configuration, and RLS tests.
3. **MVP research:** products, collections, membership links, provenance, and CRUD authorization.
4. **Profitability:** scenarios and reproducible decimal-safe calculations.
5. **P1 features:** suppliers, offers, comparisons, exports, and any approved integrations.
6. **P2 features:** grounded AI insight persistence and related evidence links.
7. **Release gate:** backup/restore rehearsal, RLS negative tests, migration validation, data-integrity tests, and approval for production deployment.

## Acceptance criteria

- [ ] Existing schema was audited before modifications.
- [ ] No duplicate Auth system or accidental migration to Neon/NextAuth.
- [ ] All tenant-owned tables have tested RLS and server authorization.
- [ ] Product, collection, supplier, and scenario relationships cannot cross tenant boundaries.
- [ ] Money and source provenance are stored correctly; no fabricated live data.
- [ ] Schema migrations are versioned, reviewed, and tested in development first.
- [ ] Existing production data is preserved unless an approved migration explicitly changes it.
- [ ] Unit/integration tests cover constraints, membership roles, unauthorized access, and calculation snapshots.
- [ ] No secrets, service-role keys, or customer data appear in the repository or client bundle.

## Instructions to Claude Code / Codex

**First task only:** Read this file and the master PRD, inspect the existing repository and database migration files, and write a schema gap analysis and proposed implementation sequence. **Do not execute migrations, connect to or alter production, or switch database/auth providers without my explicit approval.**

## References

- `@context/PRD.md` — master product requirements
- `@context/project-overview.md` — app architecture and workflows
- `@context/project-spec.md` — feature specifications
- `@context/coding-standards.md` — engineering/security standards
- `@context/implementation-roadmap.md` — phased delivery plan
- Supabase docs: https://supabase.com/docs
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
