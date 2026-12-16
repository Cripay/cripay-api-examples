# Demo store — integrate Cripay in 10 minutes

A one-file store (Hono + `@cripay/sdk`) that shows the whole loop: create a payment on your server, let the customer pay in the embedded checkout, mark the order paid from the signed webhook.

1. Get a **test API key** from the dashboard (Developers → API keys): `cpr_test_…`. Test keys only see testnets and never move real funds.
2. Create a **webhook endpoint** pointing at your server (Developers → Webhooks, or with the SDK) and keep its `whsec_…` secret.
3. Run the store:

```bash
CRYPTOPAY_API_KEY=cpr_test_… CRYPTOPAY_WEBHOOK_SECRET=whsec_… \
CRYPTOPAY_API_URL=https://api.cripay.app CRYPTOPAY_CHECKOUT_URL=https://cripay.app \
pnpm --filter cryptopay-demo-store start
# open http://127.0.0.1:4242
```

What the code does (`src/server.ts`):

- `POST /checkout` → `cryptopay.payments.create({ amount, merchant_order_id, metadata })` with the order id as `Idempotency-Key`, then redirects to the order page.
- The order page loads `embed.js` from the checkout host and opens the modal with `data-cryptopay-checkout-url`.
- `POST /webhooks/cryptopay` → `constructEvent(...)` verifies the signature and marks the order `paid` on `payment.confirmed`. The browser never decides whether an order is paid.

Local end-to-end without a wallet (API running in test mode with `RUN_INDEXER=true`):

```bash
CRYPTOPAY_API_KEY=cpr_test_… pnpm --filter cryptopay-demo-store smoke
```

The smoke test registers a temporary webhook endpoint, creates an order, calls `test.simulatePayment(id, { outcome: "success" })` and waits for the signed webhook to flip the order to `paid`.
