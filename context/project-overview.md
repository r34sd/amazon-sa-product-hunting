> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# 🛒 Amazon.sa Product Hunting AI App

> **Project overview and proposed technical blueprint**  
> Status: **Planning — repository not yet audited**  
> Primary marketplace: **Amazon Saudi Arabia (`amazon.sa`)**  
> Primary currency: **SAR**  
> Audience: Private owner workspace, with optional invited team members  
> Intended coding assistants: **Claude Code / OpenAI Codex**

## 1. 🎯 Product vision

Build a private, production-oriented SaaS workspace for discovering, documenting, comparing, and evaluating potential Amazon.sa products. The app combines product research, supplier quotes, collections, transparent unit economics, and evidence-grounded AI assistance.

**Non-negotiable principle:** no invented live marketplace data. An unavailable API or missing price must appear as unavailable, not as a fabricated value.

### Goals
- Save Amazon.sa URLs or ASINs as research records, even without an API connection.
- Keep research organized by collections, tags, and status.
- Compare products and supplier quotes across **Alibaba, Made-in-China, and AliExpress**.
- Estimate landed costs, Amazon fees, VAT assumptions, profit, margin, ROI, and break-even price transparently.
- Support AI summaries and decision assistance based on **actual saved evidence**.
- Protect workspace data through authentication, authorization, and database RLS.

### Out of scope for the initial release
- Guaranteed sales/demand predictions or guaranteed winning products.
- Unauthorized scraping, CAPTCHA bypass, or unsupported marketplace integrations.
- Automatic purchasing, supplier outreach, or publishing Amazon listings.
- Public product research sharing by default.
- Native desktop/mobile apps and automatic binary updates (future, separately designed).

## 2. 🧩 Feature specification

| Module | Required behavior | MVP priority |
|---|---|---|
| 🔐 Accounts | Sign up/in/out, reset password, private sessions | P0 |
| 🏢 Workspaces | Authorized members, roles, isolation between organizations | P0 |
| 🔎 Research | Save URL/ASIN, manual data, notes, source/time/status | P0 |
| 📁 Collections | Create, rename, archive, delete, add/remove products | P0 |
| 🧮 Calculator | Reproducible per-unit estimates with explicit assumptions | P0 |
| ⚖️ Comparison | Compare products with missing/stale data visible | P1 |
| 🏭 Suppliers | Multiple offers per product, MOQ, lead time, quote source | P1 |
| 🔌 Integrations | Approved and authorized APIs; show connection status | P1, dependent on access |
| 🤖 AI assistant | Evidence-grounded summaries and comparison explanations | P2 |
| 📊 Reports | Dashboard and authorized CSV export; XLSX/PDF later | P2 |
| 🔔 Updates | In-app release notices for web users | P2 |

**Research statuses:** `NEW`, `RESEARCHING`, `SHORTLISTED`, `REJECTED`.  
**Field provenance:** `VERIFIED`, `USER_ENTERED`, `ESTIMATED`, `MISSING`, `STALE`.

For a product record, capture fields **only when available**: name, ASIN, category, brand, permitted image, URL, price, rating, review count, sales rank, weight, dimensions, notes, and capture timestamp. A `VERIFIED` label requires evidence and a capture date; it is not a promise that a value remains current.

## 3. 🏗️ Proposed architecture

**Baseline from planning notes:** Next.js, React hooks, TypeScript, Tailwind CSS, Supabase Auth, Supabase PostgreSQL, RLS, and Next.js server actions/route handlers. **Do not change an existing working architecture without first auditing it.**

```mermaid
flowchart TD
    U[👤 Authorized user] --> UI[Next.js / React / Tailwind UI]
    UI --> A[Supabase Auth]
    UI --> S[Next.js server actions / API routes]
    S --> Z[Server-side authorization & validation]
    Z --> DB[(Supabase PostgreSQL + RLS)]
    Z --> CALC[Decimal-safe profit calculator]
    Z --> INT[Approved marketplace / supplier adapters]
    Z --> AI[Optional AI service]
    INT --> EXT[Authorized external APIs]
    AI --> DB
```

**Boundary rules:** Keep privileged secrets server-side. Verify workspace membership for each operation. Treat external API results, product pages, supplier text, and AI output as untrusted data. RLS is defense in depth, not a substitute for checking authorization in server code.

### Suggested repository organization (adapt to actual code)

```text
app/
  (auth)/
  (dashboard)/
    dashboard/
    products/
    collections/
    compare/
    suppliers/
    calculator/
    reports/
    settings/
  api/
components/
lib/
  auth/
  db/
  validation/
  calculations/
  integrations/
  ai/
supabase/migrations/
tests/
project-overview.md
project-spec.md
coding-standards.md
ai-interaction.md
current-feature.md
```

## 4. 🗄️ Proposed data model

This is a **conceptual design, not a claim about the existing database**. Before implementation, inspect existing migrations, tables, RLS policies, and workspace membership rules. Avoid creating duplicate tables if equivalents already exist.

```mermaid
erDiagram
    WORKSPACE ||--o{ MEMBERSHIP : has
    USER ||--o{ MEMBERSHIP : joins
    WORKSPACE ||--o{ PRODUCT : owns
    WORKSPACE ||--o{ COLLECTION : owns
    COLLECTION ||--o{ COLLECTION_ITEM : contains
    PRODUCT ||--o{ COLLECTION_ITEM : listed_in
    PRODUCT ||--o{ SUPPLIER_OFFER : has
    SUPPLIER ||--o{ SUPPLIER_OFFER : quotes
    PRODUCT ||--o{ PROFIT_SCENARIO : evaluated_by
    PRODUCT ||--o{ FIELD_EVIDENCE : supported_by
```

### Entity responsibilities

| Entity | Key purpose |
|---|---|
| User | Supabase Auth identity (`auth.users`); no duplicate password storage |
| Workspace | Tenant boundary for private SaaS research |
| Membership | User/workspace role and authorization relationship |
| Product | Product candidate, ASIN, research status, descriptive fields |
| Collection / CollectionItem | Many-to-many organization of saved products |
| Supplier / SupplierOffer | Supplier identity and dated product-specific quotes |
| ProfitScenario | Inputs, assumptions, and calculated output snapshot |
| FieldEvidence | Source URL, field name, value, provenance, captured date |

### Example Prisma models (optional, illustrative)

> **Decision required:** The uploaded specification chooses Supabase PostgreSQL but does **not** require Prisma. Only adopt Prisma if the existing project uses it or there is an approved reason to add it. Prisma models alone do **not** create or enforce Supabase RLS. Use SQL migrations/policies and integration tests for tenant isolation. These examples intentionally omit the full user-auth schema and should **not** be pasted into production as a complete migration.

```prisma
// Conceptual subset. Use with an existing datasource and generator.
// Supabase Auth owns user identities; userId refers to auth.users.id.

enum ResearchStatus {
  NEW
  RESEARCHING
  SHORTLISTED
  REJECTED
}

enum Provenance {
  VERIFIED
  USER_ENTERED
  ESTIMATED
  MISSING
  STALE
}

model Workspace {
  id          String       @id @default(uuid()) @db.Uuid
  name        String
  products    Product[]
  collections Collection[]
  memberships Membership[]
  createdAt   DateTime     @default(now())
}

model Membership {
  workspaceId String    @db.Uuid
  userId      String    @db.Uuid
  role        String    // validate allowed roles in DB and application
  workspace   Workspace @relation(fields: [workspaceId], references: [id])
  @@id([workspaceId, userId])
  @@index([userId])
}

model Product {
  id           String          @id @default(uuid()) @db.Uuid
  workspaceId  String          @db.Uuid
  workspace    Workspace       @relation(fields: [workspaceId], references: [id])
  title        String
  asin         String?
  amazonUrl    String?
  category     String?
  brand        String?
  status       ResearchStatus  @default(NEW)
  notes        String?
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt
  collectionItems CollectionItem[]
  offers       SupplierOffer[]
  scenarios    ProfitScenario[]
  evidence     FieldEvidence[]
  @@index([workspaceId, status])
  @@index([workspaceId, asin])
}

model Collection {
  id          String           @id @default(uuid()) @db.Uuid
  workspaceId String           @db.Uuid
  workspace   Workspace        @relation(fields: [workspaceId], references: [id])
  name        String
  archivedAt  DateTime?
  items       CollectionItem[]
  @@index([workspaceId])
}

model CollectionItem {
  collectionId String     @db.Uuid
  productId    String     @db.Uuid
  collection   Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  product      Product    @relation(fields: [productId], references: [id], onDelete: Cascade)
  @@id([collectionId, productId])
}

model Supplier {
  id       String          @id @default(uuid()) @db.Uuid
  name     String
  platform String          // Alibaba, Made-in-China, AliExpress, etc.
  offers   SupplierOffer[]
}

model SupplierOffer {
  id          String   @id @default(uuid()) @db.Uuid
  productId   String   @db.Uuid
  supplierId  String   @db.Uuid
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  supplier    Supplier @relation(fields: [supplierId], references: [id])
  sourceUrl   String?
  currency    String   // ISO 4217, e.g. USD or SAR
  unitCost    Decimal  @db.Decimal(18, 4)
  moq         Int?
  leadDays    Int?
  quoteDate   DateTime?
  notes       String?
  @@index([productId])
}

model ProfitScenario {
  id          String   @id @default(uuid()) @db.Uuid
  productId   String   @db.Uuid
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  name        String
  currency    String   @default("SAR")
  inputs      Json     // versioned, validated calculator input schema
  results     Json     // versioned, reproducible output snapshot
  calculatedAt DateTime @default(now())
  @@index([productId])
}

model FieldEvidence {
  id          String     @id @default(uuid()) @db.Uuid
  productId   String     @db.Uuid
  product     Product    @relation(fields: [productId], references: [id], onDelete: Cascade)
  fieldName   String
  value       Json?
  provenance  Provenance
  sourceUrl   String?
  capturedAt  DateTime?
  @@index([productId, fieldName])
}
```

**Schema review before migration:** enforce tenant consistency across collection items and supplier offers (not just foreign-key existence), prevent unauthorized cross-workspace links, set suitable deletion behavior, constrain roles/currencies/amounts, and implement/test RLS for every exposed table. A globally shared `Supplier` directory may need its own access policy or may instead be workspace-scoped. For Prisma connection pooling and migration access, follow the selected Supabase/Prisma version's documented configuration.

## 5. 💰 Profit calculation specification

All amounts must show **currency, unit basis, source, and whether they are estimated**. Use a decimal arithmetic library or equivalent precision-safe approach.

| Metric | Proposed calculation / rule |
|---|---|
| Per-unit sourcing | Supplier unit quote × disclosed currency conversion rate |
| Landed cost | Sourcing + packaging/prep + allocated freight + applicable import/customs cost |
| Marketplace expenses | Referral + fulfillment/FBA + allocated storage + advertising + returns allowance + other selling costs |
| Net profit/unit | Net sales proceeds (on a clearly defined tax basis) − landed cost − marketplace expenses − applicable non-recoverable taxes |
| Margin | Net profit ÷ consistently defined net sales basis × 100 |
| ROI | Net profit ÷ explicitly defined invested cost basis × 100 |
| Break-even price | Solve for selling price under the selected tax, fee, and cost assumptions; account for percentage-based fees |

**Tax and fee guardrails:** distinguish VAT-inclusive from VAT-exclusive prices, VAT collected/remitted, and recoverable versus non-recoverable input VAT; never double-count VAT. Saudi tax treatment and current Amazon.sa fee schedules require verified, dated sources and may depend on seller circumstances. Missing required inputs must produce an **incomplete** estimate, not a silently assumed zero. Store scenario versions and calculation timestamps.

## 6. 🔌 External data and AI integration policy

```mermaid
flowchart LR
    IN[Amazon URL / ASIN / supplier link] --> V[Validate input]
    V --> C{Permitted data source connected?}
    C -- Yes --> F[Fetch via approved adapter]
    F --> P[Normalize and attach source/time]
    C -- No --> M[Manual entry / unavailable state]
    M --> DB[(Research record)]
    P --> DB
    DB --> A[AI explanation using stored evidence]
    A --> R[User-visible answer with uncertainty]
```

- Marketplace/supplier integrations are **not presumed connected**. Check credentials, terms, allowed fields, rate limits, and actual responses.
- If an official or licensed source is unavailable, save the URL and offer manual entry.
- Never bypass access restrictions or use unsafe arbitrary URL fetching; protect against SSRF, redirect abuse, and private-network access.
- AI outputs must be grounded in stored records and must not turn guesses into verified values.
- No external side effects (supplier contact, payments, listing publication) without explicit user approval.

**Potential integrations to evaluate, not promises:** [Amazon Selling Partner API](https://developer-docs.amazon.com/sp-api/), [Supabase](https://supabase.com/docs), [Prisma](https://www.prisma.io/docs), and supplier-approved integrations as their terms and access allow. Verify marketplace coverage and permissions before selecting any connector.

## 7. 🎨 UI / UX design

**Design direction:** clean, minimal, professional SaaS research workspace; desktop-friendly tables and mobile-responsive detail screens. Accessible keyboard navigation, labeled inputs, adequate contrast, and clear validation feedback.

| Screen | Main elements |
|---|---|
| 📊 Dashboard | Research counts, shortlisted products, collections, estimate summaries, integration health |
| 🔎 Product Research | URL/ASIN input, manual form, filters, saved candidates, source freshness |
| 📁 Collections | Create/rename/archive, saved products, tags, research status |
| ⚖️ Compare | Side-by-side product metrics with provenance and missing-data labels |
| 🏭 Suppliers | Alibaba / Made-in-China / AliExpress quotes, MOQ, lead time, currencies |
| 🧮 Profit Calculator | Editable cost/fee/tax assumptions, formulas, scenario results |
| 📄 Reports | CSV export, later XLSX/PDF, source dates and assumptions |
| ⚙️ Settings | Workspace, membership, API connection status, release notices |

### ✨ Frontend component and animation stack

| Layer | Recommended tool | Purpose |
|---|---|---|
| App UI | Next.js + React + TypeScript | Typed components and application routes |
| Styling | Tailwind CSS | Responsive layouts, design tokens, light/dark themes |
| Component primitives | shadcn/ui (optional; audit existing library first) | Accessible forms, dialogs, tables, and navigation |
| Animations | **Motion for React (formerly Framer Motion)** | Page transitions, card feedback, dialogs, and layout animations |
| Icons | Lucide React | Consistent lightweight iconography |
| Charts | Recharts (optional) | Profit and comparison charts |

**Install only after checking the existing package manager and dependencies:** `npm install motion` for an npm-based project. Import with `import { motion, AnimatePresence, useReducedMotion } from "motion/react"`. Do not install the legacy `framer-motion` package by default in a new setup.

### Motion design requirements

- **Navigation:** subtle page entrances and sidebar expansion; avoid reanimating the entire page on every data refresh.
- **Research:** gentle hover/focus feedback for product cards; animate additions to collections and filtering when practical.
- **Comparison:** smooth opening/closing of comparison panels, with readable tables throughout.
- **Calculator:** animate expandable fee breakdowns and lightweight feedback; keep displayed numbers accurate and accessible.
- **Dialogs and alerts:** use `AnimatePresence` for exit transitions; preserve focus management, escape behavior, and screen-reader announcements.
- **Loading and success:** restrained skeleton and confirmation effects, never animation that obscures source status or errors.

### Accessibility and performance constraints

- Honor `prefers-reduced-motion` using `useReducedMotion` or equivalent; provide minimal or no nonessential animation.
- Prefer transform and opacity transitions; avoid expensive layout thrashing and large list animations.
- Target brief UI transitions (roughly 150–300 ms by default); avoid distracting, continuous motion.
- Keep keyboard interactions, focus visibility, accessible labels, and stable layout working without JavaScript animation.
- Respect Next.js server/client component boundaries: Motion components requiring hooks/interactions belong in client components; avoid turning entire pages into client components unnecessarily.
- Test on mobile and lower-powered devices. Animations must never delay core tasks or interfere with save, delete, and calculation results.

**Key UI states:** loading, empty, permission denied, integration unavailable, stale source, incomplete estimate, save success, and actionable error. Light/dark theme optional. Use confirmation for destructive actions.

## 8. 🛡️ Security, privacy, and operations

- Supabase Auth sessions; verified workspace membership on each protected server operation.
- PostgreSQL RLS on all client-exposed tenant tables; test cross-user and cross-workspace denial.
- Never put service-role credentials or API secrets in browser bundles or source control.
- Validate all inputs on the server; use parameterized queries/safe ORM operations.
- Apply rate limits, request-size limits, and timeouts to expensive and external-data endpoints.
- Avoid raw HTML injection; treat retrieved text as untrusted to prevent prompt injection.
- Use privacy-aware logs, appropriate retention, private storage, and least-privilege access.
- Separate development/staging/production credentials and data.
- Plan database backups, restore drills, reversible migrations, monitoring, error alerts, and rollback.
- Run unit, integration, E2E, and security-oriented checks; **no system is guaranteed unhackable**.
- Web release notices may inform active users of updates; desktop/mobile signed auto-updates are a separate future requirement.

## 9. 🗓️ Delivery roadmap

| Phase | Deliverable | Exit condition |
|---|---|---|
| 0 | Repository audit | Existing code, schema, RLS, scripts, tests and gaps documented |
| 1 | Auth and tenant isolation | Cross-user/workspace access denied and tested |
| 2 | Product CRUD | Save/edit/delete URL or ASIN and manual research with provenance |
| 3 | Collections and filtering | Persistent collections, statuses, search and filters |
| 4 | Profit calculator | Tested, reproducible calculations with visible assumptions |
| 5 | Comparison and suppliers | Compare saved products and dated supplier quotes |
| 6 | Approved integrations | Real data shown only where authorized sources work |
| 7 | AI assistant | Evidence-grounded summaries with safe permissions |
| 8 | Reports and release hardening | Exports, monitoring, accessibility, tests, backup/rollback review |
| 9 | Private deployment | **Only after explicit owner approval** and release checks |

### Acceptance checklist
- [ ] Users can authenticate and access only authorized private research.
- [ ] Product records, collections, and supplier offers persist in the database.
- [ ] URLs/ASINs can be saved even when no marketplace API is connected.
- [ ] Sources, captured dates, missing fields, stale values, and estimates are clearly labeled.
- [ ] Calculator scenarios are reproducible and unit-tested.
- [ ] Server authorization and RLS isolation have integration tests.
- [ ] No fabricated marketplace metrics, leaked secrets, or unapproved external actions.
- [ ] Tests and known risks are reported accurately.
- [ ] Private deployment occurs only after explicit approval.

## 9A. 🎨 Approved visual reference — InsightX-inspired dark dashboard

**Design reference:** `design-reference.png` (provided by the product owner). Use this screenshot as a **visual direction**, not as a source of factual metrics, licensed assets, or an instruction to copy another brand. Build an original interface branded **Amazon.sa Product Hunting AI App**.

### Design tokens (starting values; adjust after reviewing existing UI)

| Token | Suggested value | Purpose |
|---|---|---|
| App canvas | `#0B0B0C` | Near-black main background |
| Sidebar and panels | `#18191A` | Dark elevated surfaces |
| Card border | `#282A2B` | Subtle separation |
| Primary text | `#F6F7F8` | Headlines and primary data |
| Secondary text | `#9A9D9F` | Labels, hints, metadata |
| Accent lime | `#B7E44B` | Positive indicators and chart highlights |
| Active navigation | `#F8F9FA` with `#111213` text | Selected sidebar item |
| Error/warning | Semantic red/amber tokens | Do not use lime for errors |

**Visual geometry:** left sidebar (~220px on desktop), top search/actions bar, 12–16px rounded cards, subtle 1px borders, compact control pills, generous chart areas, tight but readable data tables, and restrained shadows. Use consistent spacing and typography rather than pixel-copying the screenshot.

### Reference-to-product mapping

| Screenshot element | Amazon.sa application component | Data rule |
|---|---|---|
| Analytics heading | Product Hunting Dashboard | Workspace-scoped |
| Revenue Analytics chart | Estimated Product Profitability | Calculated from saved scenarios; label estimates |
| Traffic Source card | Research Activity / Opportunity Signals | Do not imply actual Amazon traffic without verified data |
| Top Countries bars | Top Researched Categories | Based on saved research counts |
| Conversion Funnel | Research Funnel: Saved → Analyzed → Shortlisted → Approved | Based on actual product status transitions |
| Key Insights | AI Research Insights | Grounded in saved records; disclose uncertainty |
| Sales Performance nav | Product Performance | Only verified sales metrics if integrated; otherwise research metrics |
| User / Customer Metrics nav | Supplier Analytics | Quotes, MOQ, lead times, and sourcing comparisons |
| Growth Trends nav | Market & Research Trends | Differentiate internal activity from external market trends |

### Required navigation

- Dashboard
- Product Research
- Collections
- Compare Products
- Suppliers
- Profit Calculator
- AI Insights
- Reports
- Integrations
- Settings

### Dashboard layout

```mermaid
flowchart TB
  subgraph Shell[Application shell]
    Side[Collapsible dark sidebar]
    subgraph Main[Main content]
      Top[Header: search / workspace / notifications / profile]
      subgraph Upper[Top analytics row]
        Profit[Wide profitability trend chart]
        Signal[Research activity / opportunity summary]
      end
      subgraph Lower[Lower analytics row]
        Funnel[Research funnel and shortlist progress]
        Categories[Top categories and AI insights]
      end
      Products[Recent researched products / comparison table]
    end
  end
  Top --> Upper --> Lower --> Products
```

### Motion for React behavior

- Use `motion/react` for subtle card entrances, expandable navigation, dialogs, hover feedback, and filter transitions.
- Typical durations: **150–250 ms** for controls, **250–400 ms** for panel transitions. Use easing appropriate to the action; avoid bouncy finance charts.
- Animate `transform` and `opacity` where possible; avoid expensive layout animation on large tables.
- Use accessible chart interactions and preserve keyboard focus in dialogs and navigation.
- Honor `prefers-reduced-motion`; show meaningful information without relying on animation.
- Do not animate fake numbers or display placeholder business metrics as actual performance.

### Responsive and accessibility behavior

- Desktop: fixed/collapsible sidebar, two-column analytics composition with a wide primary chart.
- Tablet: collapsed navigation and stacked secondary insight cards.
- Mobile: drawer navigation, single-column cards, horizontally scrollable comparisons with accessible labels.
- Maintain readable contrast, focus-visible indicators, semantic headings, and chart text alternatives.

### Component plan

`AppShell`, `SidebarNav`, `TopBar`, `MetricCard`, `ProfitabilityChart`, `ResearchFunnel`, `CategoryBreakdown`, `AIInsightsPanel`, `RecentProductsTable`, `SourceStatusBadge`, `EmptyState`, `LoadingSkeleton`, `ProfitScenarioEditor`.

**Implementation acceptance criteria:** the dashboard matches the reference's dark/lime visual language, retains the app's unique branding, is responsive, works with real saved records, has clear empty states, respects reduced motion, and passes accessibility and performance checks. **Do not hardcode the screenshot's revenue, visitors, country shares, or conversion numbers.**

## 10. 🤖 Instructions for Codex / Claude Code

1. Read `project-spec.md`, `coding-standards.md`, `ai-interaction.md`, and `current-feature.md` if present.
2. **Inspect the existing repository first**. This overview is a design proposal, not a verified description of existing implementation.
3. Compare existing tables and workflows against the conceptual Prisma example; do not automatically install Prisma or run migrations.
4. Apply the Motion for React requirements in Section 7 and the approved visual reference in Section 9A when implementing UI features; inspect existing dependencies first and respect reduced-motion settings.
5. Propose one small feature, its files, acceptance criteria, risks, and tests before editing.
6. Implement incrementally; preserve working code and unrelated user changes.
7. Run relevant checks and report which commands actually passed or failed.
8. Update `current-feature.md` only with verified progress.
9. Do not deploy, publish, purchase services, alter external accounts, or run destructive operations without approval.

---

### References
- [Amazon Selling Partner API documentation](https://developer-docs.amazon.com/sp-api/)
- [Supabase documentation](https://supabase.com/docs)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Next.js documentation](https://nextjs.org/docs)
- [Prisma documentation](https://www.prisma.io/docs)
- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/)

*Prepared from the supplied project specification. Architecture, Prisma models, and implementation recommendations are proposed additions requiring validation against the actual repository.*

- [Motion for React documentation](https://motion.dev/docs/react)
- [shadcn/ui documentation](https://ui.shadcn.com/docs)
- [Lucide icons](https://lucide.dev/)


## Final UI authority and reconciliation (2026-11-03)

**Approved primary visual and flow reference:** `context/references/Product Hunting App v2.dc.html` (with `support.js`); `context/references/Product Hunting App.dc.html` is an older comparison, not the primary implementation target. The earlier `context/screenshots/dashboard-ui-main.png` is secondary inspiration only where it does not conflict with v2. The original `context/references/prototype-provided-project-overview.md` is preserved as the supplied baseline.

**Conflict resolution:** Security, data integrity, authorization, financial calculation and integration restrictions in this document and `project-spec.md` take precedence over prototype shortcuts. For layout, visual tokens, page structure, copy, and UI states, follow v2. If v2 and an older dashboard phase file disagree, follow v2 and the updated phase files.

**Observed v2 design:** Geist font, near-black `#0B0B0C` canvas, off-white `#F6F7F8` text, lime `#B7E44B` accent, compact premium dark cards, collapsible navigation, responsive mobile drawer, sample-data indicator, workspace selector/identity, and explicit Missing/Estimated/User-entered provenance labels. Do not replace this with a generic analytics dashboard.

**Observed v2 flows:** sign-in; account creation; workspace naming; optional first-product onboarding; dashboard; product capture/list/detail; collections/list/detail; product comparison; suppliers/quotes; profit calculator; evidence-grounded AI assistant; CSV export; workspace settings, members and release notices. UI prototypes may simulate interactions locally; production implementation must replace simulated state with authorized persistent operations, never trust client-supplied workspace IDs, and never label unverified data as live.

**Status:** The supplied HTML is a reference prototype, not a Next.js codebase or proof of a deployed, secure application. Audit the real repository before implementation.
