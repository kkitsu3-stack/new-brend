# KITSUNE V2.0 — production architecture foundation

Current scope: prototype, 21 HTML pages, 11 demo products, 48 existing concept images. No design or image changes.

## Architecture
- Existing static storefront and localStorage demo cart remain intact.
- Vercel Node.js web handlers under /api: catalog, quote, status, checkout.
- Server catalog snapshot uses existing 11 demo prices. Parity regression test prevents drift. No database connection, real inventory, identity, or payment provider.
- PostgreSQL migration draft: products, variants, inventory, customers, orders, order items, payment events. No migration applied. No customer data collected.
- No secrets, new paid service, payment integration, or production deployment.

## API contracts
GET /api/status — version and disabled capabilities.
GET /api/catalog — product records, demo prices in whole MNT, sizes; availableForPurchase=false.
POST /api/quote — application/json, {"items":[{"id":"origin","size":"M","qty":1}]}. Server derives price and validates quantity. Returns subtotal only, no verified shipping, tax or payable total. Invalid input 400, oversized 413, wrong media type 415.
POST /api/checkout — always 503 CHECKOUT_DISABLED. No order created, no payment charged.

## V2.1 gates
Choose database and authentication provider only with owner approval of cost, location, privacy, backup/restore and service terms. Apply migration in isolated dev environment; test role separation, RLS, verified identity, account recovery, session revocation and ownership checks. Never use the existing demo admin page as authorization.
## V2.2 gates
Transactional inventory reservation and release, staff RBAC, auditable price changes, real SKU data, validate physical product materials, sizes and photos.
## V2.3 gates
Server transaction with idempotency and stock locks; server-derived amounts, explicit customer consent and shipping/tax; signed payment webhook verification with replay and amount/currency checks; payment provider sandbox first. Do not collect card data. Define cancellation and refund policy.
## Release gates
No live checkout until all above are verified, legal/business and consumer requirements checked, data retention and deletion policies set, real mobile visual QA complete, and owner explicitly approves production. Existing older 42 images still need photography improvement. No claim that schema alone is production security.
