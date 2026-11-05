# AI research assistant and future agents

## Phase A — grounded assistant
- Answer questions using only research records that the authenticated user is authorized to view.
- Retrieve product, collection, supplier quote, dated evidence and saved calculation scenarios through tenant-scoped server tools.
- Explain comparison logic, reference records and disclose missing/stale data.
- If a field is absent, say it is unknown. Do not fabricate sales volume, demand, Amazon fee, rank, reviews, live price or supplier offer.
- Use a deterministic calculation tool for profit and ROI, never the language model's free-form arithmetic as the source of truth.
- Apply input limits, output schemas, token budgets, rate limits and cost monitoring.

## Phase B — agent workflows
- Example: shortlist products in a collection, compare saved supplier quotes, run scenarios, produce a draft report.
- Every tool enforces server-side workspace membership; prompts do not grant permissions.
- Read-only actions can run within budgets; external requests, exports to third parties, data deletion, purchases and other consequential actions require explicit confirmation.
- Treat URLs, supplier text, uploaded content and model outputs as untrusted; resist prompt injection and prevent secret disclosure.
- Log tool invocation, input source IDs, result status and approvals without logging secrets.

## Acceptance
- Cross-workspace data exfiltration tests fail closed.
- Model refuses to claim missing values are live.
- Incorrect or stale inputs trigger clear warnings.
- Agent cannot perform write/external actions without authorization and required approval.
