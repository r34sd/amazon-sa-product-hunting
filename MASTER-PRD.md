> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Amazon.sa Product Hunting AI App
## Product Requirements Document (PRD)

**Version:** 1.0 — product definition for incremental development  
**Date:** 5 November 2026  
**Product status:** Design prototype available; production implementation and integrations not verified  
**Initial marketplace:** Amazon Saudi Arabia (`amazon.sa`)  
**Primary currency:** Saudi Riyal (SAR)  
**Primary audience:** Independent Amazon sellers and small product-research teams  
**Design authority:** The supplied *Product Hunting App v2* HTML prototype; earlier prototype is secondary reference  
**Technical decision:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Motion for React, Recharts, Prisma 7, Neon PostgreSQL, NextAuth/Auth.js

---

## 1. Executive summary

Build a secure, private, responsive, AI-assisted product-research SaaS that lets sellers evaluate potential Amazon.sa products from first capture to a documented sourcing decision. The platform combines manual or authorized product data, research statuses, collections, dated supplier quotes, transparent profitability scenarios, comparisons, grounded AI assistance, and exports. The product must work meaningfully even when no live marketplace API is connected.

**Product promise:** Make product decisions more organized, traceable, and financially transparent—not guarantee winning products or future sales.

**Core non-negotiable:** Never fabricate live marketplace prices, sales volume, fees, supplier offers, rankings, ratings, or demand. Clearly distinguish **verified**, **user-entered**, **estimated**, **missing**, and **stale** values.

## 2. Product goals and measures

### Goals
1. Let a new user create a private workspace and save their first Amazon.sa product in minutes.
2. Keep product candidates, supplier quotes, calculations, and notes in one place.
3. Make research decisions auditable through dated sources and visible assumptions.
4. Produce reproducible profitability estimates and comparisons.
5. Add AI analysis that cites saved evidence and states uncertainty.
6. Provide a polished, mobile-responsive experience suitable for real use and portfolio demonstration.

### Suggested success indicators (targets to validate, not existing results)
- A new user can complete sign-up, onboarding, and first product save without support.
- Every cross-workspace access attempt is denied in automated tests.
- Profitability calculation tests cover missing inputs, VAT handling, rounding, negative profit, and zero denominators.
- No unverified data is displayed as live or authoritative.
- Key workflows pass end-to-end tests in supported browsers and mobile viewports.
- AI outputs identify their supporting records and never silently substitute missing values.

## 3. Users and roles

**Workspace owner:** Creates and administers a workspace, invites members, manages settings, and controls access.  
**Research member:** Adds and edits product research, supplier quotes, collections, and scenarios within granted permissions.  
**Read-only reviewer (later):** Views research and exports if explicitly permitted; cannot change records.  
**Solo seller:** Uses the same workspace model with one member.

All sensitive operations require authentication and server-side membership/role authorization. Do not assume that hiding a button secures an action.

## 4. Experience and visual direction

The supplied **v2 prototype** is the primary UX reference. It shows sign-in, registration, workspace naming, first-product onboarding, a collapsible navigation shell, research dashboard, product list/detail, collections, comparisons, suppliers, calculator, AI insights, exports, and workspace settings.

- Premium dark SaaS style: near-black `#0B0B0C`, bright lime accent approximately `#B7E44B`, light text approximately `#F6F7F8`, restrained borders, rounded cards, and readable typography.
- Collapsible desktop sidebar, accessible mobile navigation drawer, breadcrumb/page heading, search and prominent **Add product** action.
- Responsive cards, data tables, charts, filters, product detail views, drawers, confirmation dialogs, and contextual empty/loading/error states.
- Subtle Motion animations, keyboard accessibility, clear focus states, reduced-motion support, and usable contrast.
- Visible **Sample data** labeling in demo mode. Live user data and fictional demo records must never be mixed ambiguously.
- Use the supplied HTML prototype as a **visual and interaction reference**, not as proof of backend correctness or as a reason to preserve its old Supabase wording.

## 5. Primary user journey

1. User signs up or signs in.
2. User creates/names a private workspace; default marketplace is Amazon.sa and default display currency is SAR.
3. User pastes an Amazon.sa URL or ASIN, or creates a manual product record.
4. The application validates and saves the record even without marketplace API access; unavailable fields remain **Missing**.
5. User enriches the record with notes, category, status, dated evidence, supplier quotes, and collection membership.
6. User enters pricing and cost assumptions to create a saved profitability scenario.
7. User compares candidates, checks stale/missing information, and shortlists or rejects products.
8. User optionally asks AI to summarize evidence and explain risks.
9. User exports a workspace-authorized report and makes their own sourcing decision.

## 6. Functional requirements

### 6.1 Accounts, sessions and onboarding — P0
- Email-based sign-in and account creation; email verification and password reset as supported by the chosen Auth.js provider design.
- Secure sessions, sign-out, protected application routes, anti-enumeration and rate-limited authentication flows.
- Workspace name, default Amazon.sa marketplace and SAR currency during onboarding.
- Optional first-product entry; allow skipping to dashboard.
- Show clear onboarding progress and recover gracefully from interrupted setup.
- **Implementation note:** NextAuth/Auth.js is the selected stack; determine whether credentials or OAuth providers are enabled before implementation. Password storage, verification, reset, and email delivery must be deliberately implemented where applicable; Auth.js does not automatically provide all these flows.

### 6.2 Workspaces and permissions — P0
- Every product, collection, quote, scenario, note, evidence record, and export is scoped to a workspace.
- Owner/member roles with explicitly defined capabilities; invite workflow only after authorization and email delivery decisions are settled.
- Verify membership and permissions on every server action and API route, including nested record lookups and exports.
- Never trust a workspace ID supplied by the client without authorization checks.
- Membership changes, deletions, and sensitive changes generate audit events.

### 6.3 Product capture and research — P0
- Add a product from a valid `amazon.sa` URL or ASIN; optionally enter a product manually.
- Store title, ASIN, source URL, category, brand, permitted image, price, rating, review count, sales rank, dimensions, weight, notes, and capture date **only where supplied or lawfully retrieved**.
- Reject unsupported/malformed URLs; normalize ASINs and avoid duplicate records according to workspace rules.
- Research status: **NEW, RESEARCHING, SHORTLISTED, REJECTED**; a separate manual approval marker may be introduced if needed by the prototype's funnel.
- Search, sort, filter by category/status and inspect a detailed product view.
- Product detail displays dated evidence and provenance per significant field.
- Support edit and delete with confirmation; show cascade consequences before destructive deletion.
- If Amazon Selling Partner API or another authorized integration is disconnected, explain that products still save but missing values must be entered or verified manually.

### 6.4 Data provenance and freshness — P0
- For key research fields use **VERIFIED, USER_ENTERED, ESTIMATED, MISSING, STALE**.
- Record source type, source reference/URL where allowed, captured-at timestamp, and verification date.
- A verified value means evidence was captured, **not** that the value remains current.
- Configurable freshness rules may mark older data stale; never silently refresh or fabricate a value.
- Missing inputs remain null/unknown, not zero.

### 6.5 Collections and shortlists — P0
- Create, rename, archive, restore, and delete collections.
- Add/remove products; allow one product in multiple collections.
- Show collection name, count, recent update and status; display helpful empty states.
- Provide collection-specific filtering and navigation back to products.
- Use workspace authorization for every collection-product association.

### 6.6 Profitability calculator — P0
- User-configurable scenario inputs: selling price, whether VAT is included, unit sourcing cost, supplier currency and conversion assumption, inbound shipping, customs/duties assumptions, handling, packaging, Amazon referral fee, fulfillment/storage/other marketplace charges, returns allowance, and other expenses as applicable.
- Outputs: net revenue excluding output VAT where relevant, landed unit cost, fee breakdown, total cost, estimated profit per unit, net margin, ROI, and break-even selling price.
- **Prototype-specific initial convention:** the example assumes 15% VAT-inclusive selling price and applies a referral fee to the VAT-inclusive selling price. These are **scenario assumptions**, not universal tax or fee rules; the production calculator must make them explicit and configurable and must validate current Saudi tax and Amazon fee treatment before real-world reliance.
- Use decimal-safe arithmetic, explicit currency conversion and documented rounding. No AI model should compute authoritative totals.
- If a required input is missing, show **Incomplete estimate** and list missing inputs. Do not replace missing values with zero.
- Save named scenarios (e.g., base/best/worst case) with input snapshots, formula version, assumption timestamps and provenance.
- Compare scenarios and display transparent per-unit breakdowns.
- Unit tests must cover VAT inclusive/exclusive cases, zero cost, negative margin, missing values, and exchange-rate precision.

### 6.7 Suppliers and dated offers — P1
- Record supplier platform: **Alibaba, Made-in-China, AliExpress**, or another manually entered source.
- Store supplier identity, product association, quote date, source link, quote currency, unit cost, MOQ, lead time, shipping terms/estimate, notes and provenance.
- Support multiple dated offers for a product, comparisons, and expired/stale quote indicators.
- Never infer that a platform listing is an accepted supplier quote or that a supplier is verified without evidence.
- No automatic supplier contact, purchase orders or payments in MVP.

### 6.8 Product comparison — P1
- Select multiple authorized products and compare research status, prices, cost assumptions, saved scenarios, estimated margin, supplier quote coverage, and data freshness.
- Clearly display **Missing** or **Stale** cells rather than inventing comparable values.
- Allow user to open source product details, adjust scenarios, and save a comparison snapshot later.
- Ranking is optional and must show the scoring methodology and uncertainty.

### 6.9 Dashboard and analytics — P1
- Overview cards: researched products, shortlisted products, collections, and estimated profit metrics derived from valid saved scenarios.
- Research activity graph reflects **internal product activity**, never Amazon customer traffic.
- Estimated profitability chart uses saved scenario calculations, with visible assumptions and a target-margin indicator.
- Research funnel/status distribution reflects actual status changes; distinguish current status distribution from a true historical conversion funnel.
- Top researched categories and recent research records; AI insights card only when backed by available evidence or explicitly labeled demo content.
- Filters, tooltips, loading, empty and error states; demo-only values labeled clearly.

### 6.10 AI research assistant — P2
- Answer questions about **authorized saved workspace data**: strongest shortlisted candidate, missing or stale fields, supplier quote comparisons, scenario differences, break-even explanations, and collection summaries.
- Retrieve evidence and calculated results through controlled server-side tools; cite specific product/scenario/quote records and dates in responses.
- Explain assumptions, uncertainty, and unavailable information. Do not present predictions as observed sales data.
- The initial assistant is **read-only**: it cannot contact suppliers, purchase, edit records, or publish listings.
- Validate structured model output, guard against prompt injection in supplier descriptions/external pages, enforce workspace permissions, set usage limits and log costs safely.
- Advanced multi-step AI agents are a later enhancement, requiring tool permissions, human approval for changes and evaluation tests.

### 6.11 Reports and exports — P2
- Workspace-scoped CSV exports of products, collections, quotes and scenario summaries.
- Respect permissions, CSV injection protection, encoding and audit requirements.
- XLSX and PDF exports are later enhancements, not launch blockers.
- Clearly label provenance, currency, assumption dates and estimated figures in exported results.

### 6.12 Settings, integrations and notices — P1/P2
- Workspace name, members/roles, default marketplace and currency settings.
- Integration status page showing connected/disconnected Amazon or supplier sources; no fabricated live connection state.
- In-app release notices and version information for web users.
- Audit-visible destructive actions and clear confirmation dialogs.

## 7. External data and integration policy

- Marketplace and supplier data may be imported **only** from sources the app is authorized to use and in compliance with applicable terms.
- Amazon Selling Partner API access and capabilities are subject to eligibility and permissions; do not assume access or complete product research coverage.
- No unauthorized scraping, CAPTCHA bypass, bulk harvesting, or fake API responses presented as live data.
- If an integration is absent, the product remains useful through user entry and dated evidence.
- Isolate external adapters behind validated server-side interfaces, with rate limits, retries, timeouts, logging and source attribution.

## 8. Technology and system architecture

**Selected direction from the later project discussion:** Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Motion for React, Recharts, Lucide React, **Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js**. Hosting and AI model provider remain decisions to finalize.

- UI uses server-rendered views where practical, with client components for charts, drawers, filters and animations.
- Server routes/actions handle validation, authorization, business operations and controlled integrations.
- Prisma accesses Neon PostgreSQL; database migrations are versioned and reviewed, never applied to production casually.
- Separate development and production Neon environments/branches, least-privilege credentials and tested backup/recovery procedures.
- Authentication and application authorization are separate concerns: Auth.js sessions identify users; server code must enforce tenant boundaries.
- Never assume the earlier prototype's Supabase Auth/RLS labels reflect the final architecture. **This PRD supersedes those implementation details while retaining the prototype's UX.**
- Keep secrets server-side; use schema validation for input and output; sanitize user-supplied content.

## 9. Conceptual domain model

- **User:** identity, verified email if applicable, account state.
- **Auth account/session/verification token:** records required by the chosen Auth.js provider/session strategy.
- **Workspace and Membership:** private tenant and role-based access.
- **Product:** Amazon.sa candidate, research status, metadata and notes.
- **FieldEvidence:** source, timestamp, provenance, freshness and field-level value history.
- **Collection and CollectionProduct:** reusable many-to-many organization.
- **Supplier and SupplierOffer:** source platform, dated quotes and commercial terms.
- **ProfitScenario:** immutable input snapshot, formula version, results and currency assumptions.
- **Comparison:** optional saved group of products and scenario references.
- **AIInsight/AIConversation:** grounded responses and linked evidence, with privacy retention controls.
- **AuditEvent and ExportJob:** traceable sensitive actions and authorized exports.
- **ReleaseNotice and IntegrationConnection:** workspace notices and permitted integration state.

Schema design must use appropriate foreign keys, indexes, unique constraints and safe deletion rules. Cross-workspace references must be rejected even if a client manipulates identifiers. Seed data must be fictional, repeatable and never run against production unintentionally.

## 10. Security, privacy and reliability requirements

- Passwords, if credentials auth is enabled, must be securely hashed with a current approved algorithm and never logged; prohibit known demo passwords in production.
- Use secure cookies, CSRF protections appropriate to the authentication flow, session expiry and revocation policies.
- Verify access to **every** product, quote, collection, scenario, comparison, export and AI retrieval operation.
- Apply rate limits to authentication, exports, AI requests and external integrations.
- Validate and constrain URLs, file types, payload sizes, numeric ranges and supplier text.
- Prevent SQL injection through safe Prisma query patterns; avoid unsafe raw queries.
- Protect against XSS, SSRF, prompt injection, CSRF, IDOR, insecure direct object access and accidental data leakage.
- Use HTTPS, environment-managed secrets, safe logging, dependency updates and least-privilege access.
- Define retention/deletion, user data export, audit logging, backup, recovery and incident response before launch.
- Provide understandable errors without exposing internals. Monitor availability and error rates.
- Do not claim the app is unhackable; document security controls and verify them continuously.

## 11. Accessibility, responsiveness and performance

- Support desktop, tablet and mobile layouts matching the v2 prototype's interaction patterns.
- Keyboard-operable navigation, drawers, dialogs, search and tables; labeled inputs and accessible charts/summaries.
- Respect reduced-motion settings and readable contrast.
- Use pagination or virtualization for large datasets, efficient database queries, image optimization and responsive loading states.
- Avoid unnecessary client-side data exposure and oversized bundles.

## 12. Delivery stages and exit criteria

### Stage 0 — Product and design baseline
Confirm the final v2 experience, user roles, initial data assumptions, MVP boundaries, and unresolved technology/provider decisions. No deployment.

### Stage 1 — Visual implementation
Reproduce the v2 interface: sign-in/onboarding screens, responsive shell, dashboard, research list, collections, detail views, comparisons, suppliers, calculator and settings using **clearly labeled fictional demo data**. **Exit:** accessible responsive prototype approved against design.

### Stage 2 — Secure accounts and workspaces
Implement Auth.js/NextAuth, Neon, Prisma, memberships and protected operations. **Exit:** users can create private workspaces and cross-tenant access tests fail safely.

### Stage 3 — Real product research and collections
Implement validated CRUD, provenance, research statuses, notes, collections and first-product onboarding. **Exit:** data persists and users can complete the core research workflow without external APIs.

### Stage 4 — Supplier offers and deterministic calculations
Implement quotes, scenario snapshots, formula tests, comparison views and clear missing-value handling. **Exit:** documented calculations are reproducible and tested.

### Stage 5 — Dashboard analytics and CSV export
Connect real saved data to charts and summaries; implement authorized exports. **Exit:** no fabricated metrics, charts reconcile with records, exports pass security tests.

### Stage 6 — Evidence-grounded AI
Add read-only AI assistant with citations, cost controls and adversarial evaluation. **Exit:** AI can explain stored research without inventing sources or changing data.

### Stage 7 — Authorized integrations and advanced agents
Add only approved marketplace/supplier adapters; evaluate agent workflows with explicit permissions and approval gates. **Exit:** integration data is attributed and failures are safe.

### Stage 8 — Production hardening and controlled release
Complete end-to-end tests, security review, backups, monitoring, privacy terms, operational runbooks, accessibility checks and deployment approval. **Exit:** release checklist signed off; no public deployment without owner approval.

## 13. Acceptance tests (minimum)

1. A new user signs up, creates a workspace and saves a valid Amazon.sa product record.
2. A disconnected Amazon API never blocks manual product capture or invents missing fields.
3. A user in workspace A cannot read, modify, delete or export workspace B's records, including through crafted IDs.
4. Products can be added to multiple collections and removed without corrupting other collections.
5. Multiple dated supplier quotes can be saved and compared without assuming quote validity.
6. Missing required profit inputs produce an incomplete estimate, not a false numeric result.
7. Profit calculation outputs match independently specified decimal test fixtures.
8. Research dashboard statistics reconcile with authorized stored records and exclude fictional data outside demo mode.
9. AI answers cite authorized records, flag stale/missing fields, and refuse unsupported live-data claims.
10. CSV exports escape formula-like values and include only authorized workspace data.
11. Destructive operations require confirmation and leave appropriate audit events.
12. Core flows work on keyboard, mobile and desktop; tests and production build pass.

## 14. Explicit non-goals for the first release

- Guaranteed profitable products, sales forecasts, demand certainty or autonomous buying decisions.
- Unauthorized scraping or bypassing marketplace protections.
- Automated supplier outreach, order placement, Amazon listing publication or payments.
- Native Windows, iOS or Android apps; binary update delivery.
- Publicly sharing private research by default.
- Full multi-marketplace expansion at launch (design for extensibility, launch with Amazon.sa).
- XLSX/PDF reporting and autonomous agents as prerequisites for the first usable MVP.

## 15. Decisions still to confirm

1. Exact Auth.js providers: credentials, Google OAuth, or both; email verification and password reset service.
2. Team invitation flow and role matrix for owner/member/reviewer.
3. Hosting region, production domain, observability provider and operational budget.
4. AI provider/model, usage limits, retention policy and evaluation criteria.
5. Authorized Amazon/supplier data access and fallback policies.
6. VAT/tax assumptions, fee schedules, exchange-rate source and how users confirm them.
7. Product scoring methodology, if an opportunity score is shown.
8. Export scope, audit retention and legal/privacy disclosures.
9. Whether to support marketplace expansion and multiple currencies after MVP.

## 16. Portfolio and commercial-readiness criteria

A credible public demonstration should use fictional data and show the complete workflow: **sign in → save product → add supplier quote → calculate profit → compare → shortlist → ask grounded AI → export**. The engineering story should show tested business logic, tenant isolation, clear source attribution, CI checks, deployment practices, and the ability to explain architectural trade-offs. Real customer data, private research and credentials must remain private.

---

### Source alignment and limitations

- **Directly reflected from the supplied v2 prototype:** onboarding, dark/lime UI, internal research activity, profitability chart, research funnel, category summaries, product research and details, collections, supplier quotes, calculator assumptions, read-only evidence-based AI, exports, settings and release notices.
- **From the established project decisions:** Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js replaces the older Supabase backend labels present in the prototype. This is an intentional later architecture choice, not something demonstrated by the HTML prototype.
- **Proposed engineering requirements:** security, testing, acceptance criteria, operational controls and release stages specify how to build a real production system; they are not claims that the application already implements them.

**End of PRD**
