# Webhook verification samples

Every CryptoPay webhook is a POST with a JSON body and three headers: `X-CryptoPay-Signature: v1=<hex>` (HMAC-SHA256 of `"{timestamp}.{raw body}"` with the endpoint's `whsec_…` secret; two `v1=` values for 24 h after a rotation), `X-CryptoPay-Timestamp` (Unix seconds; reject if older than 5 minutes) and `X-CryptoPay-Event-Id`. Always verify the **raw** body bytes, never a re-serialised JSON.

| Language | Verify | Receiver | Self-check |
| --- | --- | --- | --- |
| Node | `@cripay/sdk` `constructEvent` | `node/server.mjs` | `pnpm --filter cryptopay-webhook-node test` (also writes `fixture.json`) |
| Python 3.8+ | `python/verify.py` | `python/server.py` | `python3 python/test_verify.py` |
| PHP 8+ | `php/verify.php` | `php/webhook.php` | `php php/verify_test.php` |

Each receiver acts only on events whose `mode` matches `CRYPTOPAY_MODE` (default `test`; set `live` in production, since test endpoints receive only test events but a handler should not rely on that alone) and ignores an `event.id` it already handled (retries and replays redeliver the same id; the samples keep ids in memory or a temp file, use your database).

The three implementations are checked against the same fixture, so a signature produced by the API verifies identically in each language. Acknowledge with `200` within a few seconds and do slow work afterwards; the dispatcher retries non-2xx responses at 1 m, 5 m, 30 m, 2 h, 6 h, 12 h and 24 h.
