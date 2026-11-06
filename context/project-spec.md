> **2026-11-06 final stack decision:** authentication is **Clerk** and the database/backend is **Convex** (convex.dev). This supersedes the earlier Prisma 7 + Neon PostgreSQL + NextAuth/Auth.js plan and any Supabase references below. Follow `context/production/START-HERE.md`, `architecture.md` and `decisions-and-risks.md` on conflicts; the principles here (workspace isolation, provenance, exact money, seed safety) still apply. Historical text is retained for traceability.

# Amazon.sa Product Hunting AI App — Project Specification

Build a **private, production-oriented Amazon.sa Product Hunting AI App**. Follow this specification in Claude Code or OpenAI Codex. Inspect the existing repository before changing code; do not replace working features or claim integrations are live unless verified.

## FEATURES

### Product research
- Paste Amazon.sa product links or ASINs and save research records.
- Research through authorized, working marketplace data sources; offer manual entry when integrations are unavailable.
- Save product title, ASIN, category, brand, image (where permitted), source URL, price, ratings, reviews, rank, weight, dimensions, notes, and capture date **only where available**.
- Label each field as verified, user-entered, estimated, missing, or stale. Never fabricate live prices, rankings, sales, demand, or competition.
- Filter and search by product name, category, status, date, and estimated profitability.

### Accounts and collections
- Secure sign-up, sign-in, sign-out, password reset, and private user dashboard.
- Use Supabase Auth and workspace membership where supported by the existing project.
- Create, rename, archive, and delete collections; save and remove products.
- Support tags, notes, and research statuses: New, Researching, Shortlisted, Rejected.
- Enforce server-side authorization and database Row Level Security (RLS).

### Product comparison
- Compare saved products side by side by selling price, sourcing cost, fees, shipping, profit, margin, ROI, supplier options, and research notes.
- Highlight missing, stale, and estimated values; never silently treat missing inputs as zero.
- If AI ranks products, display scoring factors, underlying evidence, and uncertainty.

### Supplier comparison
- Support Alibaba, Made-in-China, and AliExpress supplier records.
- Store supplier name, source link, unit quote, currency, minimum order quantity, shipping, lead time, sample cost, packaging, notes, and quote date.
- Compare multiple suppliers for each product.
- Only convert currencies with a disclosed sourced or user-entered exchange rate.
- Do not claim live supplier inventory or quotes without a permitted connected source.

### Profit calculator
- Editable inputs: selling price, unit sourcing cost, order quantity, inbound freight, packaging, prep, customs/import costs, Amazon referral fees, fulfillment/FBA fees, storage, advertising, returns allowance, and other expenses.
- Support configurable Saudi VAT/tax assumptions, distinguish VAT-inclusive/exclusive prices, and avoid double-counting taxes or fees.
- Calculate estimated per-unit landed cost, total fees, net profit, margin, ROI, and break-even price.
- Display formulas, assumptions, input sources, timestamps, and estimate labels.
- Use decimal-safe arithmetic and consistent SAR currency rounding. Do not hardcode unverified current Amazon.sa fees or tax treatment.

### AI research assistant
- Summarize saved research and sourced supplier details, explain tradeoffs, and identify missing information.
- Ground conclusions in actual stored data and clearly label predictions and uncertainty.
- Treat product pages and supplier text as untrusted; prevent prompt injection and data leakage.
- Never make purchases, contact suppliers, or publish Amazon listings without explicit approval.

### Reports and updates
- Dashboard for research counts, shortlisted products, collections, and estimated profitability.
- Export authorized research to CSV first; optionally add Excel and PDF reports later.
- Show source freshness, integration status, loading states, errors, and helpful empty states.
- For web releases, provide an in-app update notice when useful; desktop/mobile automatic updates require a separate signed update system if those clients are ever built.

## TECHNICAL

- **Frontend:** Next.js, React functional components and hooks, TypeScript.
- **Styling:** Tailwind CSS, responsive and accessible components.
- **Backend:** Existing Next.js server actions or route handlers.
- **Database:** Supabase PostgreSQL with migrations, constraints, indexes, and RLS.
- **Authentication:** Supabase Auth; authorize every sensitive server operation and test cross-user/workspace isolation.
- **Validation:** Validate URLs, IDs, currency amounts, text, and permissions server-side.
- **Integrations:** Use official or appropriately licensed marketplace/supplier APIs only when connected and permitted. Do not bypass CAPTCHAs, access restrictions, or rate limits.
- **Security:** Protect secrets server-side, use least privilege, prevent SSRF from user-supplied URLs, rate-limit expensive endpoints, sanitize errors, review dependencies, and keep logs privacy-conscious.
- **Testing:** Unit tests for calculations; integration tests for database access and RLS; end-to-end tests for authentication, research, collections, comparisons, and calculations.
- **Operations:** Separate development and production configuration; backups, monitoring, migrations, and rollback procedures.
- **Deployment:** Private by default. Do not deploy, publish, purchase services, modify external accounts, or perform destructive database operations without explicit owner approval.
- **Existing code:** Inspect the repository before making architectural changes. Preserve working code and use its established patterns where practical.

## UI

- Clean, modern SaaS dashboard for Amazon.sa product research, with a professional minimal appearance.
- Sidebar: Dashboard, Product Research, Collections, Compare, Suppliers, Profit Calculator, Reports, Settings.
- Search bar, responsive tables, filters, product cards, detail views, and clear primary actions.
- Product cards show image where available, name, marketplace, price, research status, and source freshness.
- Side-by-side comparison table and editable profit calculator with immediate feedback.
- Clearly distinguish verified values, user entries, estimates, missing values, and stale data.
- Accessible form labels, keyboard controls, validation messages, and responsive mobile layouts.
- Optional light/dark theme.

## DEVELOPMENT PLAN

1. Audit the existing repository, scripts, Supabase schema, migrations, authentication, RLS, and tests; report actual findings.
2. Secure authentication, private workspaces, and server-side data authorization.
3. Build persistent product research CRUD with manual entry and URL/ASIN saving.
4. Build collections, tags, notes, search, and filters.
5. Build and unit-test the transparent profit calculator.
6. Build product and supplier comparisons using saved data.
7. Connect approved real marketplace and supplier data sources when available; never fabricate results.
8. Add grounded AI assistance with permissions and safety controls.
9. Add reports, export, usability polish, monitoring, and release checks.
10. Verify key flows, security, backups, and rollback readiness before seeking approval for private deployment.

## ACCEPTANCE CRITERIA

- Users can sign in and access only their authorized private research.
- Product records, collections, and supplier offers persist correctly in the database.
- Product URLs can be saved even without a live integration; unavailable data is labeled accurately.
- Comparisons and estimates show their sources, assumptions, and missing inputs.
- Calculations are reproducible and covered by automated tests.
- RLS and server-side permissions are tested for cross-user/workspace access.
- No fabricated live data, hardcoded secrets, or unauthorized external actions.
- Test results and unresolved issues are reported truthfully; an attractive UI alone does not mean the app is production-ready.

## AI CODING AGENT INSTRUCTIONS

Read `project-overview.md`, `coding-standards.md`, `ai-interaction.md`, and `current-feature.md` if present. Use this `project-spec.md` as the main feature specification. Inspect the actual codebase first, identify conflicts, and implement one feature at a time. Before each substantial change, explain the plan and security risks. Afterward, run relevant checks, report actual results, and update `current-feature.md` with verified progress. Do not deploy or make destructive changes without approval.


## Final v2 prototype acceptance additions
- Implement visual parity with `context/references/Product Hunting App v2.dc.html` and preserve its onboarding, dashboard, research detail, collection detail, comparison, supplier quote, calculator, AI assistant, export, and workspace screens.
- Provide responsive collapsed sidebar/mobile drawer and clear loading, empty, error, missing and stale states.
- Treat sample UI values and canned AI answers in the prototype as **demonstration only**, not actual results.
- Implement CSV export before XLSX/PDF; implement release notices as an in-app web feature, not automatic native app updates.
- Preserve the prototype's explicit no-SP-API-connected and evidence/provenance warnings.
- Follow `context/implementation-roadmap.md` for staged delivery and test gates.
