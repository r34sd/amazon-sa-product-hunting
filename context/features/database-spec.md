> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability. **This specification was written for Prisma/Neon/Auth.js:** its schema, migration and adapter details do not apply; a Clerk + Convex version is written at the start of Phase 4.

# Amazon.sa Product Hunting AI App — Database Specification

**Status:** Proposed; audit and approval required before implementation  
**Chosen stack:** Prisma ORM 7 + Neon serverless PostgreSQL + NextAuth.js (Auth.js)  
**Original source:** `database-spec.md` — retained unchanged  
**Scope:** Multi-tenant SaaS database, authentication persistence, migrations, and data-access rules

## 1. Overview

Build the database for a private **Amazon.sa Product Hunting AI App** using **Prisma 7**, **Neon PostgreSQL**, and **NextAuth.js / Auth.js**. Support product research, collections, supplier quotes, product comparisons, SAR profitability estimates, grounded AI insights, workspace administration, and reports/exports. The final v2 HTML prototype is the **visual UI reference**, not a source of live marketplace facts or backend behavior.

**Architecture decision:** Neon is the sole application PostgreSQL database, Prisma 7 is the application ORM/migration layer, and NextAuth/Auth.js is the authentication system. **Do not implement Supabase Auth, Supabase RLS, or parallel authentication/session systems.** If an existing Supabase project contains data, first produce a migration assessment; do not delete or modify it without explicit approval.

## 2. Source documents and precedence

Read before implementation:

- `context/PRD.md` — product behavior and priorities
- `context/project-overview.md` and `context/project-spec.md` — feature scope
- `context/coding-standards.md` — coding and security conventions
- `context/implementation-roadmap.md` — phase sequence
- `context/references/Product Hunting App v2.dc.html` — final visual reference, if present
- This document — **authoritative for database/ORM/authentication choices** where older docs still mention Supabase

Before editing other MD files, flag any references to Supabase Auth, Supabase-specific RLS, `auth.users`, or Supabase client environment variables for deliberate replacement. Do not silently overwrite the original documents.

## 3. Database environments and migration policy

- Use **Neon PostgreSQL**, with separate development and production branches or isolated databases and separate credentials.
- Development `DATABASE_URL` must never point to production. Use a dedicated direct database URL for migration workflows where required by the installed Prisma 7/Neon setup; keep credentials server-side.
- **Always use versioned Prisma migrations** (`prisma/migrations/`) for schema changes. Never use `prisma db push` against production; never reset or apply migrations to production without approval.
- Review migration SQL, indexes, constraints, destructive operations, and rollback/restore strategy before execution.
- Store secrets in local environment variables and deployment secret management. Commit only `.env.example` with placeholder values.
- Confirm connection pooling, serverless driver/adapter requirements, Prisma client generation and configuration against the **installed Prisma 7 version** before writing setup code.

## 4. Prisma 7 implementation requirements

- Use a `prisma/schema.prisma` data model and the Prisma 7-supported configuration approach (including `prisma.config.ts` where required by the installed version).
- Use the correct Prisma 7 client generator, output path, PostgreSQL adapter/connection strategy, and migration commands based on the current official documentation. **Do not copy outdated Prisma 5/6 examples without checking compatibility.**
- Instantiate and reuse Prisma Client appropriately for Next.js development and server runtime. Never import the database client into client components.
- Use Prisma transactions for atomic multi-table changes; implement appropriate uniqueness constraints, foreign keys, referential actions and indexes.
- Use `Decimal` for monetary amounts and rates; avoid JavaScript floating-point arithmetic for persisted financial calculations.
- Keep migration files, schema and generated client versions synchronized in CI.

Official references:
- https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-to-prisma-7
- https://www.prisma.io/docs/getting-started/prisma-orm/quickstart/prisma-postgres
- https://neon.com/docs

## 5. Authentication: NextAuth.js / Auth.js

- Use **NextAuth/Auth.js** with an official Prisma adapter version compatible with the selected Next.js/Auth.js/Prisma 7 combination.
- Include adapter-required models and fields: **User, Account, Session, VerificationToken**. Check the adapter's current model shape, mappings, IDs, and required indexes before generating the schema.
- Implement email verification and account recovery according to the chosen provider and approved product flows; use secure session cookies and HTTPS in production.
- Prefer database sessions when compatible with the chosen providers/adapter; if JWT sessions are selected, document why and ensure server-side authorization remains authoritative.
- Never expose passwords, provider access/refresh tokens, session tokens, or verification tokens to the browser or application logs.
- If credentials-based login is approved, implement password hashing, rate limiting, recovery and provider compatibility explicitly; **do not assume the Prisma adapter automatically provides secure password authentication**.
- On first sign-in, create or assign the user's workspace and membership through a safe, idempotent server-side flow. Do not rely on the client to grant itself an owner role.

Official reference: https://authjs.dev/getting-started/adapters/prisma

## 6. Multi-tenant authorization model

- `User` represents identity; `Workspace` (or `Organization`) represents a tenant; `WorkspaceMember` represents membership and role.
- Support `owner`, `admin`, `member`, and optional `viewer` roles subject to PRD approval. Define an explicit permissions matrix before implementation.
- Every workspace-owned record must carry `workspaceId` (or a defensible equivalent ownership chain).
- **Neon + Prisma does not automatically provide Supabase RLS.** Enforce tenant isolation in server-side data access, authorization services, queries, writes, exports, background jobs, and API routes. Consider PostgreSQL RLS as optional defense in depth only after its connection/session implications are designed and tested.
- Never trust a `workspaceId`, `userId`, role, or resource ID from client input without checking current membership and permission.
- Prevent cross-workspace access and insecure direct object references (IDOR) with negative tests for every resource type.
- Log security-sensitive changes without logging secrets or sensitive tokens.

## 7. Proposed Prisma domain models

These are **logical entities**, not a final Prisma schema. Align names with the actual repository and PRD; implement the minimum necessary per phase.

| Domain | Proposed models | Essential fields and constraints |
|---|---|---|
| Identity | `User`, `Account`, `Session`, `VerificationToken` | Auth.js Prisma adapter-required fields, unique provider account and token constraints |
| Workspaces | `Workspace`, `WorkspaceMember`, `WorkspaceInvitation` (later) | Workspace name, creator, unique `(workspaceId, userId)`, role, timestamps |
| Marketplace | `Marketplace` | Unique code `amazon.sa`, default currency `SAR` |
| Product research | `ResearchProduct`, `ProductSource` | Workspace, ASIN or URL, title/category/status, notes, source/provenance, capture time |
| Collections | `Collection`, `CollectionProduct` | Workspace ownership, name, product membership, unique `(collectionId, productId)` |
| Suppliers | `Supplier`, `SupplierQuote` | Workspace, provider (`Alibaba`, `Made-in-China`, `AliExpress`, other), product, currency, MOQ, price, shipping, lead time, quote date |
| Comparison | `ComparisonSet`, `ComparisonItem` | Workspace, selected products, optional profitability scenario |
| Profitability | `ProfitScenario` | Workspace/product, SAR assumptions, Amazon fee estimates, VAT treatment, shipping, sourcing, profit/margin/ROI snapshot, formula version |
| AI insights | `AIInsight`, `AIInsightEvidence` (later) | Workspace/product, model, timestamp, grounded statements and evidence links |
| Exports and operations | `ExportJob`, `AuditEvent` (as needed) | Workspace, actor, status, metadata, timestamps, retention policy |

### Relationship and indexing requirements

- Index frequently filtered fields: `workspaceId`, `createdAt`, `status`, `productId`, `collectionId`, and `(workspaceId, createdAt)` where appropriate.
- Enforce unique constraints for membership and collection membership; assess whether ASIN uniqueness should be **per workspace and marketplace** rather than global.
- Explicitly choose `onDelete` behavior: deleting a workspace should require an approved destructive workflow; never casually cascade-delete financial history, audit events, or research evidence.
- Use stable IDs and timestamps (`createdAt`, `updatedAt`) for all core entities.
- Prefer soft deletion or archival for user research when retention/recovery matters; document deletion and privacy requirements.

## 8. Product research and provenance

- Support manual Amazon.sa URL/ASIN input and research notes.
- Treat all price, sales, fee, review, and supplier values as **manual inputs or estimates** unless backed by an authorized data source.
- Record source type, source URL/reference, capture timestamp, verification state, and optional evidence for imported values.
- Do not build unauthorized scraping or invent live marketplace values. Respect source permissions, quotas, and terms.

## 9. Financial data and calculations

- Default presentation currency: **SAR**. Preserve original supplier quote currency and exchange-rate assumptions when applicable.
- Persist inputs separately from calculated results, including purchase cost, MOQ, inbound shipping, duties, tax/VAT assumptions, Amazon referral/FBA or fulfillment fees, other costs, and selling price.
- Calculate landed cost, net profit, margin, ROI and break-even from a **versioned formula**; unit-test each calculation and edge case.
- Use exact decimal handling and explicit rounding policy. Clearly mark outputs as **estimates**, not authoritative tax or Amazon fee quotes.
- VAT and fee rules must be configurable and verified for the applicable seller scenario; do not hardcode an unverified tax interpretation.

## 10. Data access and application boundaries

- Put Prisma and database access in server-only modules (e.g. `src/lib/db/`, `src/server/`).
- Use validated server actions or API routes; validate input using a schema library such as Zod.
- Enforce authentication, membership, authorization and workspace scoping on **every** read/write, not only in UI navigation.
- Use pagination, bounded queries, rate limits, idempotency for retried writes, and transactions for multi-record operations.
- Use object storage for uploaded files/images where needed; store secure references and metadata in PostgreSQL rather than large binary blobs.

## 11. Security, privacy, and reliability

- Apply least-privilege DB credentials, secret rotation, encrypted transport, production backups and tested restoration procedures.
- Protect against CSRF (where relevant), XSS, SQL injection, SSRF on URL ingestion, brute-force login, enumeration and malicious uploads.
- Prefer Prisma parameterization; strictly review any raw SQL and never interpolate untrusted input.
- Define audit events, retention periods, data deletion/export handling, and production observability without sensitive data leakage.
- Treat AI-generated text as untrusted content; require evidence citations and never execute model output as privileged database commands.
- Maintain separate development/staging/production configurations and a deployment approval gate.

## 12. Implementation phases

1. **Phase 0 — Audit:** inspect existing Next.js app, old Supabase code/migrations, auth, schema, and MD files; propose transition plan. No destructive changes.
2. **Phase 1 — Foundation:** configure Neon development branch, Prisma 7, migrations, generated client and health checks.
3. **Phase 2 — Auth/workspaces:** NextAuth/Auth.js adapter models, providers, sessions, workspace membership and authorization tests.
4. **Phase 3 — Research/collections:** products, provenance, collections, secure CRUD.
5. **Phase 4 — Suppliers/comparison:** supplier quotes, comparison sets and cross-tenant tests.
6. **Phase 5 — Profitability:** decimal inputs, versioned calculations, snapshots and financial tests.
7. **Phase 6 — AI/exports:** evidence-backed insights, authorized integrations, exports and audit events.
8. **Phase 7 — Release:** migrations review, backups, privacy/security review, E2E tests, private deployment after approval.

The **UI prototype can be implemented before these backend phases** with local demo data. Do not present prototype data as live records.

## 13. Acceptance criteria

- [ ] Prisma 7 and Neon setup is verified against current documentation and installed versions.
- [ ] Schema and migration history are committed; no production `db push` or unapproved resets.
- [ ] NextAuth adapter-required models (`User`, `Account`, `Session`, `VerificationToken`) are present and compatible.
- [ ] Login, logout, session expiration and protected routes are tested.
- [ ] Every workspace-owned operation verifies server-side authorization; cross-workspace tests fail safely.
- [ ] Product, collection, supplier, comparison and profitability records support the PRD's MVP flows.
- [ ] All monetary calculations use decimal-safe operations and documented assumptions.
- [ ] Mock/manual/authorized-source data is distinguishable and source metadata is stored.
- [ ] No secrets or provider tokens are exposed to clients or logs.
- [ ] Production migration/deployment remains blocked until owner approval.

## 14. Open decisions requiring approval

- Exact Auth.js version and provider(s): OAuth, magic link, or credentials.
- Database sessions versus JWT sessions.
- Workspace roles and invitations for MVP.
- Data migration from any pre-existing Supabase environment, if applicable.
- Hosting platform and deployment region; Neon branch, pooling and backup policy.
- Which authorized Amazon/supplier APIs are available, and which fields remain manual.
- Profit/VAT formula assumptions and currency exchange source.
- AI model provider, usage limits, and retention policy.

## 15. Instructions for Claude Code / Codex

> Read this specification together with `context/PRD.md`, `context/project-overview.md`, `context/coding-standards.md`, and the current repository. Use **Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js**, not Supabase. First produce an audit of the current app, schema, dependencies and conflicting documentation, then propose an incremental implementation plan. Do **not** modify production data, apply migrations, deploy, or remove an existing Supabase setup without my approval. Implement one approved phase at a time, with tests and a list of changed files.
