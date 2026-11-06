# Production Architecture — Amazon.sa Product Hunting AI App

**Status:** implementation blueprint; not evidence of a deployed or tested system.
**Stack decision (owner, 2026-11-06):** Clerk + Convex. Supersedes Prisma 7 + Neon + Auth.js and all Supabase references.

## Chosen stack
- Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Motion for React, Recharts.
- **Clerk** for authentication: sign-up/in/out, sessions, email verification and password reset as configured. **Clerk Organizations** are the candidate model for workspaces, memberships, roles and invites (to confirm in Phase 4). The v2 lamp sign-in stays as a custom UI on Clerk's sign-in APIs rather than Clerk's prebuilt widget.
- **Convex** (convex.dev) for the database and backend: schema, queries, mutations and actions are TypeScript functions running on Convex's servers. Separate development and production deployments.
- Convex authenticates requests with Clerk-issued tokens (Convex's official Clerk integration); every Convex function reads the caller's identity on the server.
- Input validation with Convex argument validators (and Zod where useful); explicit authorization checks in every query, mutation and action.
- AI via an approved LLM provider, called from server-side Convex actions with tool calls, citations and audit records.
- Hosting and background job provider to be selected; never assume Vercel deployment is approved.

## Request flow
Browser (server-rendered Next.js page + client islands) → Clerk session → Convex function (query / mutation / action) → identity check (`ctx.auth`) → workspace membership + role check → argument validation → domain logic → Convex database.
Server rendering: pages load data on the server from Convex with the user's Clerk token, then client islands subscribe for live updates where useful (keeps the "pages SSR, client islands only for interaction" rule).
AI: Convex action → authorization + rate limits + budget → approved tool functions → evidence records → model → cited result.

## Modules
- Identity: Clerk user, session, organization (workspace), membership and role.
- Research: product candidates, source provenance, notes, tags, statuses, collections.
- Suppliers: suppliers, offers, currencies, MOQ, lead times, source timestamps.
- Finance: cost inputs, fee assumptions, tax configuration, calculation snapshots, comparison.
- AI: tool executions, source references, prompts, outputs, human approvals, costs.
- Operations: audit events, exports, error monitoring, backup/restore and jobs.

## Tenant security
Every tenant-owned document carries `workspaceId`. Every Convex query, mutation and action must (1) get the caller's identity from `ctx.auth`, (2) confirm membership and role in that workspace on the server, and (3) only then read or write. Never trust a workspace ID, user ID or role sent by the client. Convex has **no row-level security**: isolation lives in these function-level checks (shared helpers), proven by negative tests with two users in two workspaces. Internal functions (`internalQuery` / `internalMutation`) are used for anything that must not be callable from the browser.

## Money and data rules on Convex
- Store money as integer minor units (halalas/cents), as the app already does; never binary floating point for money values.
- `null`/absent means "not available" (Missing), never zero.
- Provenance on every researched value: field provenance (`VERIFIED`, `USER_ENTERED`, `ESTIMATED`, `MISSING`, `STALE`) plus data origin (`MANUAL`, `ESTIMATED`, `AUTHORIZED_API`, `DEMO`), with timestamp, source reference and currency.

## Data provenance
Never claim real-time Amazon or supplier data without authorized retrieval.

## Decisions to confirm
Clerk sign-in methods (email + password, Google, email code/link), whether workspaces use Clerk Organizations, roles and invites, Convex and Clerk regions / data residency, marketplace data access agreements, tax/fee assumptions, LLM provider and data retention, hosting, email delivery, payment/subscription scope, and whether public sign-up is enabled.
