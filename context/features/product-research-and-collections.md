# Product research and collections — implementation requirements

## Goal
Provide a complete private workflow from Amazon.sa URL or ASIN to saved, searchable, comparable product research.

## Data entry
- Validate Amazon.sa URL hostname and protocol; extract ASIN only from supported patterns, otherwise allow manual ASIN input. Reject malformed inputs without crashing.
- Manual title, brand, category, notes, image reference, product status and price may be added by the user. Never auto-invent unavailable details.
- For each observed price, rank, rating, reviews, dimensions or other external fact, store origin (manual/authorized integration), observation timestamp, and currency/unit.
- Duplicate detection is scoped to workspace and marketplace; warn and offer open-existing rather than silently duplicating.

## Main flows
1. Authenticated user opens Add Product.
2. Input is validated server-side and client-side; user sees meaningful error.
3. Server checks workspace membership and permissions.
4. Persist product and audit event in a transaction; show detail page.
5. User adds research notes, tags, evidence, supplier quotes and profitability scenarios.
6. User adds to collections and changes status: NEW, RESEARCHING, SHORTLISTED, REJECTED.
7. List supports search, filter, sort, pagination and empty/loading/error states.

## Collections
- Create, rename, archive/delete collections with confirmation.
- A product may belong to multiple collections.
- Membership, collection counts and collection-product links must be tenant-scoped.
- Delete/restore policy must be decided before irreversible actions; do not cascade delete unrelated products.

## Acceptance
- No user can access a product or collection from another workspace by guessing IDs.
- Saved records survive refresh and new login.
- Invalid URLs, missing data, duplicate ASINs and expired sessions have tested UX.
- Product detail never claims a manual or estimated value is live Amazon data.
