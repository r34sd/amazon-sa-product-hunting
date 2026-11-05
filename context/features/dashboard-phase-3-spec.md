# Dashboard Phase 3 — Final v2 dashboard content

**Reference:** `context/references/Product Hunting App v2.dc.html`.

## Scope
- Match the v2 top metrics cards, **Research activity** (internal research events, not Amazon traffic), **Estimated product profitability**, **Research funnel**, **Top researched categories**, and **AI research insights**.
- Preserve target-margin control, trend tooltips, research statuses, provenance labels and data-source warnings as shown in v2.
- Use realistic but explicitly marked demo fixtures until real records exist. Use real aggregation only after persistence is implemented.
- Do not import the old generic revenue/conversion/traffic cards from the earlier dashboard reference.
- Add loading, empty, partial-data, and error states.

## Acceptance
- Charts are responsive and accessible; computed metrics have clear definitions; missing data stays missing, never silently zero.
- AI insights are clearly sample content unless grounded in real saved records.
