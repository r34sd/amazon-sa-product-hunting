# Financial calculations — domain contract

## Principles
Deterministic, tested calculations only; AI may explain results but must not invent or independently override financial numbers. Currency defaults to SAR; inputs carry currency, unit, timestamp and provenance. Use decimal arithmetic, never binary floating-point for stored money.

## Inputs per scenario
Selling price (VAT-inclusive or exclusive, explicitly chosen); sourcing unit cost; ordered quantity; international and domestic shipping; customs duty; clearance; packaging; advertising allowance; return allowance; Amazon referral fee (percent or fixed); fulfillment/storage fees; any other per-unit costs; VAT configuration and eligibility. All optional inputs must be shown as missing or assumed, not silently set to zero.

## Calculation model (illustrative, requires local tax/fee review)
- Per-unit landed cost = supplier unit cost + allocated shipping + allocated duty/clearance + allocated packaging and other inbound costs.
- Estimated unit revenue ex VAT = selling price net of output VAT *only when applicable under configured tax treatment*.
- Estimated unit profit = net revenue - landed cost - applicable Amazon fees - outbound fulfillment - advertising/returns and other included costs.
- Margin % = unit profit / net revenue × 100 when net revenue > 0; otherwise N/A.
- ROI % = unit profit / invested unit cost × 100 when invested cost > 0; otherwise N/A.
- Break-even selling price must be derived from the same assumptions and must account for percentage-based selling fees; show N/A if unsolvable.

## Non-negotiable safeguards
- Saudi VAT and marketplace fees are jurisdictional/contract-specific; do not present a universal 15% treatment or fee as universally applicable.
- Explicitly distinguish recoverable vs nonrecoverable VAT and whether prices/fees include VAT.
- Round for display to 2 decimals, retain sufficient precision during intermediate calculations, and define rounding method.
- Show scenario assumptions, missing data, source dates, warnings and versioned calculation logic.

## Tests
- Standard profitable and loss-making scenarios; zero price/cost; negative inputs; shipping allocation; VAT-inclusive/exclusive prices; fee percentages; rounding boundaries; missing required inputs; currency mismatches.
- Snapshot scenarios must remain reproducible after later edits to product data.
