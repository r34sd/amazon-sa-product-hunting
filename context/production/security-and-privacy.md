> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Security, Privacy and Threat Model

**Security goal:** risk reduction and verifiable controls; no claim that the app is unhackable.

## Threats and controls
- **Cross-workspace data leaks:** server-side membership/role checks on each query/mutation; negative integration tests with two workspaces.
- **Broken authentication:** Auth.js-supported session management, CSRF protections as appropriate, secure cookies, trusted provider configuration, credential hashing only if credentials login is selected, session invalidation.
- **Injection and XSS:** Prisma parameterized access, Zod validation, React escaping, sanitize untrusted rich content, safe link handling.
- **Secret exposure:** environment-only secrets; no client bundle, logging or repository leakage; rotation plan.
- **Abuse/cost escalation:** rate limits, quotas, max payload sizes, LLM token budgets, timeouts and retries with backoff.
- **SSRF:** do not fetch arbitrary user URLs directly; allowlisted hosts, DNS/IP checks, redirect controls, fetch timeout and size cap.
- **Prompt injection:** treat product pages and supplier text as untrusted evidence; tool permission boundaries and human confirmation before external actions.
- **Unsafe uploads/exports:** MIME and size checks, scoped access, expiring URLs, CSV formula-injection escaping.
- **Supply chain:** lockfile, dependency audits, pinned CI, least-privilege tokens.

## Privacy and compliance
Minimize personal data; define retention, deletion/export requests, AI provider data sharing, regional hosting, privacy policy, terms and consent before public launch. Verify applicable Saudi and other jurisdictional obligations with qualified counsel where needed.

## Release gates
1. Auth bypass tests fail safely.
2. Cross-tenant CRUD isolation verified.
3. No exposed secrets in repository or built JS.
4. Dependency scanning, lint, type checks and tests pass.
5. Rate limiting and error monitoring verified.
6. Backup restore tested in nonproduction.
7. Production launch explicitly approved.
