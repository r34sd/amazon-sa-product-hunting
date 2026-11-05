# Production Architecture — Amazon.sa Product Hunting AI App

**Status:** implementation blueprint; not evidence of a deployed or tested system.

## Chosen stack
- Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Motion for React, Recharts.
- Prisma ORM **7** + **Neon PostgreSQL** (development and production isolated).
- **Auth.js / NextAuth** with Prisma adapter; provider choice (OAuth vs credentials) requires approval.
- Server-side validation with Zod, explicit authorization checks on every read/write.
- AI via approved LLM provider with server-side tool calls, citations and audit logs.
- Hosting and background job provider to be selected; never assume Vercel deployment is approved.

## Request flow
Browser → Next.js route/server action → Auth.js session → workspace authorization → Zod validation → domain service → Prisma → Neon.
AI route → authorization + rate limits + budget → approved tool services → evidence records → model → cited result.

## Modules
- Identity: user, linked accounts, sessions, workspace, membership and role.
- Research: product candidates, source provenance, notes, tags, statuses, collections.
- Suppliers: suppliers, offers, currencies, MOQ, lead times, source timestamps.
- Finance: cost inputs, fee assumptions, tax configuration, calculation snapshots, comparison.
- AI: tool executions, source references, prompts, outputs, human approvals, costs.
- Operations: audit events, exports, error monitoring, backup/restore and jobs.

## Tenant security
Every tenant-owned record carries `workspaceId`; all access must scope to authenticated membership and permitted role. Never trust a workspace ID sent by a client without verifying membership. Prisma has **no automatic equivalent of Supabase RLS**; enforce service-layer authorization and verify cross-tenant isolation in integration tests. Consider PostgreSQL RLS only as an explicitly designed additional defense, not a substitute for application checks.

## Data provenance
Mark every value `MANUAL`, `ESTIMATED`, `AUTHORIZED_API`, or `DEMO`, with timestamp, source URL/reference where available, currency and confidence/limitations. Never claim real-time Amazon or supplier data without authorized retrieval.

## Decisions to confirm
Auth provider(s), marketplace data access agreements, tax/fee assumptions, LLM provider and data retention, hosting region, email delivery, payment/subscription scope, and whether public signup is enabled.
