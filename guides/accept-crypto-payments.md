# Accept crypto payments on your server

You will create a payment, mark it paid with the test-mode simulator and receive the signed webhook on your machine. Everything runs in **test mode**: nothing moves real funds and you do not need a wallet.

**You need** a terminal and one of: `curl`, Node 18+, Python 3 or PHP 8. Nothing to install from a package manager.

> **Rather let your AI agent do it?** Connect Cripay to Claude, Cursor or Codex and ask it to integrate payments: see [Use Cripay from AI tools](https://docs.cripay.app/docs/ai-integration).

## 1. Get a test key (1 minute)

1. Open [cripay.app/login](https://cripay.app/login), sign in with your email (a 6-digit code arrives) or a wallet, and name your business.
2. Go to **Developers → Keys → New test key**, keep the mode on **Test** and copy the `cpr_test_…` key. It is shown once; it stays on your server, never in a browser.

```bash
export CRIPAY_API_URL=https://api.cripay.app
export CRIPAY_API_KEY=cpr_test_...

curl -s "$CRIPAY_API_URL/v1/whoami" -u "$CRIPAY_API_KEY:"
# {"object":"whoami","mode":"test","credential":"api_key","merchant":{"name":"Your business",...},...}
```

`curl -u key:` sends the key for you. In code use the header `Authorization: Bearer cpr_test_…`.

## 2. Create a payment and pay it (1 minute)

Each script creates a payment, prints the `checkout_url` your customer would open, simulates the payment and reads the final status. Run the one for your language.

quickstart.sh:

```bash
ORDER="ORDER-$(date +%s)-$RANDOM"
PAY=$(curl -s -X POST "$CRIPAY_API_URL/v1/payments" -u "$CRIPAY_API_KEY:" \
  -H "Content-Type: application/json" -H "Idempotency-Key: $ORDER" \
  -d "{\"amount\":\"25.00\",\"merchant_order_id\":\"$ORDER\",\"description\":\"Black tee\"}")
PAY_ID=$(echo "$PAY" | sed -E 's/^\{"id":"([^"]+)".*/\1/')
echo "$PAY_ID → $(echo "$PAY" | sed -E 's/.*"checkout_url":"([^"]+)".*/\1/')"

# Test mode: pretend the customer paid. This fires the real, signed webhooks.
curl -s -X POST "$CRIPAY_API_URL/v1/test/payments/$PAY_ID/simulate" -u "$CRIPAY_API_KEY:" > /dev/null
curl -s "$CRIPAY_API_URL/v1/payments/$PAY_ID" -u "$CRIPAY_API_KEY:" | grep -o '"status":"[a-z_]*"'
```

quickstart.mjs:

```js
// node quickstart.mjs   (Node 18+, no dependencies)
const API = process.env.CRIPAY_API_URL ?? "https://api.cripay.app";

async function cripay(method, path, body, idempotencyKey) {
  const res = await fetch(API + path, {
    method,
    headers: { authorization: `Bearer ${process.env.CRIPAY_API_KEY}`, "content-type": "application/json", ...(idempotencyKey && { "idempotency-key": idempotencyKey }) },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${json.error.code}: ${json.error.message}`);
  return json;
}

const order = `ORDER-${Date.now()}`;
const payment = await cripay("POST", "/v1/payments", { amount: "25.00", merchant_order_id: order, description: "Black tee" }, order);
console.log(payment.id, "→", payment.checkout_url);

// Test mode: pretend the customer paid. This fires the real, signed webhooks.
await cripay("POST", `/v1/test/payments/${payment.id}/simulate`, { outcome: "success" });
console.log((await cripay("GET", `/v1/payments/${payment.id}`)).status); // confirmed
```

quickstart.py:

```python
# python3 quickstart.py   (standard library only)
import json, os, time, urllib.error, urllib.request

API = os.environ.get("CRIPAY_API_URL", "https://api.cripay.app")

def cripay(method, path, body=None, idempotency_key=None):
    headers = {"Authorization": f"Bearer {os.environ['CRIPAY_API_KEY']}", "Content-Type": "application/json"}
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key
    data = json.dumps(body).encode() if body is not None else None
    try:
        with urllib.request.urlopen(urllib.request.Request(API + path, data, headers, method=method)) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        raise SystemExit(json.load(e)["error"]["message"])

order = f"ORDER-{time.time_ns()}"
payment = cripay("POST", "/v1/payments", {"amount": "25.00", "merchant_order_id": order, "description": "Black tee"}, order)
print(payment["id"], "→", payment["checkout_url"])

# Test mode: pretend the customer paid. This fires the real, signed webhooks.
cripay("POST", f"/v1/test/payments/{payment['id']}/simulate", {"outcome": "success"})
print(cripay("GET", f"/v1/payments/{payment['id']}")["status"])  # confirmed
```

quickstart.php:

```php
<?php // php quickstart.php   (PHP 8 with the curl extension)
$api = getenv('CRIPAY_API_URL') ?: 'https://api.cripay.app';

function cripay(string $method, string $path, ?array $body = null, ?string $idempotencyKey = null): array {
    global $api;
    $headers = ['Authorization: Bearer ' . getenv('CRIPAY_API_KEY'), 'Content-Type: application/json'];
    if ($idempotencyKey) $headers[] = "Idempotency-Key: $idempotencyKey";
    $ch = curl_init($api . $path);
    curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    $json = json_decode(curl_exec($ch), true);
    if (curl_getinfo($ch, CURLINFO_RESPONSE_CODE) >= 400) exit($json['error']['message'] . PHP_EOL);
    return $json;
}

$order = 'ORDER-' . hrtime(true);
$payment = cripay('POST', '/v1/payments', ['amount' => '25.00', 'merchant_order_id' => $order, 'description' => 'Black tee'], $order);
echo "{$payment['id']} → {$payment['checkout_url']}\n";

// Test mode: pretend the customer paid. This fires the real, signed webhooks.
cripay('POST', "/v1/test/payments/{$payment['id']}/simulate", ['outcome' => 'success']);
echo cripay('GET', "/v1/payments/{$payment['id']}")['status'] . "\n"; // confirmed
```

What just happened:

- **`amount`** is the only required field: a decimal string in USD (`currency` defaults to `USD`). `merchant_order_id` is your order id; it comes back in every webhook.
- **`Idempotency-Key`** makes retries safe: the same key returns the same payment instead of a second one. Your order id is a good key.
- **`checkout_url`** is the hosted page your customer pays on: open it to see your business name, the amount, the coins and networks. Redirect there, or open it in a modal with [embed.js](https://docs.cripay.app/docs/guides/embed).
- **The simulator** (test keys only) moves the payment to `confirmed` and sends the same signed webhooks a real payment would. Try `{"outcome":"underpaid"}`, `overpaid`, `expired` and `failed` too.

## 3. Receive the webhook (3 minutes)

Your server learns that a payment is paid from a signed `POST`. Start a receiver for your language on port 4242:

webhook.mjs:

```js
// CRIPAY_WEBHOOK_SECRET=whsec_… node webhook.mjs   (Node 18+, no dependencies)
import { createServer } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";

const handled = new Set(); // use your database in production: events can arrive more than once

function verify(raw, signature = "", timestamp = "") {
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", process.env.CRIPAY_WEBHOOK_SECRET).update(`${timestamp}.`).update(raw).digest("hex");
  return signature.split(",").map((s) => s.trim()).filter((s) => s.startsWith("v1="))
    .some((s) => s.length === expected.length + 3 && timingSafeEqual(Buffer.from(s.slice(3)), Buffer.from(expected)));
}

createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c)).on("end", () => {
    const raw = Buffer.concat(chunks); // verify the exact bytes, before parsing
    if (!verify(raw, req.headers["x-cryptopay-signature"], req.headers["x-cryptopay-timestamp"])) return res.writeHead(400).end();
    res.writeHead(200).end(); // answer first, work after
    const event = JSON.parse(raw);
    if (handled.has(event.id)) return;
    handled.add(event.id);
    if (event.type === "payment.confirmed") console.log("paid:", event.data.payment_intent.merchant_order_id);
  });
}).listen(4242, () => console.log("listening on http://localhost:4242"));
```

webhook.py:

```python
# CRIPAY_WEBHOOK_SECRET=whsec_… python3 webhook.py   (standard library only)
import hashlib, hmac, json, os, time
from http.server import BaseHTTPRequestHandler, HTTPServer

SECRET = os.environ["CRIPAY_WEBHOOK_SECRET"].encode()
handled = set()  # use your database in production: events can arrive more than once

def verify(raw, signature, timestamp):
    if not timestamp.isdigit() or abs(time.time() - int(timestamp)) > 300:
        return False
    expected = hmac.new(SECRET, f"{timestamp}.".encode() + raw, hashlib.sha256).hexdigest()
    return any(hmac.compare_digest(s.strip()[3:], expected) for s in signature.split(",") if s.strip().startswith("v1="))

class Webhook(BaseHTTPRequestHandler):
    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length", 0)))  # verify the exact bytes, before parsing
        ok = verify(raw, self.headers.get("X-CryptoPay-Signature", ""), self.headers.get("X-CryptoPay-Timestamp", ""))
        self.send_response(200 if ok else 400)
        self.end_headers()  # answer first, work after
        event = json.loads(raw) if ok else None
        if event and event["id"] not in handled:
            handled.add(event["id"])
            if event["type"] == "payment.confirmed":
                print("paid:", event["data"]["payment_intent"]["merchant_order_id"], flush=True)

HTTPServer(("", 4242), Webhook).serve_forever()
```

webhook.php:

```php
<?php // CRIPAY_WEBHOOK_SECRET=whsec_… php -S 0.0.0.0:4242 webhook.php
$raw = file_get_contents('php://input'); // verify the exact bytes, before parsing
$timestamp = $_SERVER['HTTP_X_CRYPTOPAY_TIMESTAMP'] ?? '';
$expected = hash_hmac('sha256', "$timestamp.$raw", getenv('CRIPAY_WEBHOOK_SECRET'));
$valid = ctype_digit($timestamp) && abs(time() - (int) $timestamp) <= 300;
$matched = false;
foreach (explode(',', $_SERVER['HTTP_X_CRYPTOPAY_SIGNATURE'] ?? '') as $part) {
    $part = trim($part);
    if (str_starts_with($part, 'v1=') && hash_equals($expected, substr($part, 3))) $matched = true;
}
if (!$valid || !$matched) { http_response_code(400); exit; }

$event = json_decode($raw, true);
// Store $event['id'] and skip events you already handled: they can arrive more than once.
if ($event['type'] === 'payment.confirmed') {
    error_log('paid: ' . $event['data']['payment_intent']['merchant_order_id']);
}
http_response_code(200);
```

Cripay has to reach it, so give it a public URL with any tunnel (`npx localtunnel --port 4242`, `ngrok http 4242` or `cloudflared tunnel --url http://localhost:4242`), then register that URL once:

```bash
curl -s -X POST "$CRIPAY_API_URL/v1/webhook-endpoints" -u "$CRIPAY_API_KEY:" \
  -H "Content-Type: application/json" -d '{"url":"https://YOUR-TUNNEL-URL/"}'
# → {"id":"…","secret":"whsec_…",…}   the secret is shown once
```

Restart the receiver with `CRIPAY_WEBHOOK_SECRET=whsec_…` and run the step 2 script again. The receiver prints `paid: ORDER-…`. If it does not, `GET /v1/webhook-deliveries?payment=pay_…` shows every attempt and what your server answered (or open *Developers → Webhooks* in the app).

The signature is HMAC-SHA256 of `"<timestamp>.<raw body>"` with your secret, sent as `X-CryptoPay-Signature: v1=<hex>` with `X-CryptoPay-Timestamp`. (The headers keep the product's original technical prefix.) More in the [webhooks guide](https://docs.cripay.app/docs/guides/webhooks).

## 4. Go live

In the app, once the three steps of *Developers → Start* are done, **Go live** lists what is left, marked by what your account already has.

1. In the app, add a **payout wallet** per network family you want paid straight to you (*Where you receive*; in an older console, *Settings → Payout wallets*). On a network without one, real payments land in your [Cripay Wallet](https://docs.cripay.app/docs/concepts#settlement-where-the-money-goes).
2. Switch the app to **Live**, create a live key (`cpr_live_…`, the app asks you to confirm with an email code) and a live webhook endpoint.
3. Replace the key and the secret in your configuration. Nothing else changes: same endpoints, same fields, same events.

## Mistakes we see most

- **Trusting the browser.** Mark an order paid only from the webhook (or `GET /v1/payments/{id}` from your server), never from the checkout page or the `success_url` redirect.
- **Parsing the body before verifying.** The signature covers the raw bytes.
- **Not de-duplicating.** Retries and replays deliver the same `event.id` more than once.
- **A test key in production.** Test keys only see test networks; the checkout shows a yellow "Test mode" strip.

## Next

- [How it works](https://docs.cripay.app/docs/concepts): statuses, fees, settlement and partial payments.
- [Payment links](https://docs.cripay.app/docs/guides/payment-links): sell without code.
- [Embedded checkout](https://docs.cripay.app/docs/guides/embed): modal or inline on your site.
- [TypeScript SDK](https://docs.cripay.app/docs/sdks/typescript): `npm install @cripay/sdk`, a typed client with retries and pagination.
- [Use Cripay from AI tools](https://docs.cripay.app/docs/ai-integration): MCP server for Claude, Cursor and Codex.

## The whole payment flow

Cripay lets your business get paid in crypto the way Stripe lets it get paid by card. You tell Cripay "charge USD 25". Cripay gives you a payment page where the customer pays with USDT, USDC, BTC, ETH or SOL from any wallet or exchange (Binance, Coinbase, MetaMask, Phantom, Trust…). When the money is on the blockchain and final, Cripay tells your system. The money lands in **your own wallet**, or in your **Cripay Wallet** on a network where you have none. There is no KYC and no monthly fee. Cripay charges 0.5 % of each confirmed live payment, taken from a prepaid fee credit (the first USD 10 are free), so the customer pays no Cripay fee or surcharge and you receive everything they send.

You never touch a blockchain yourself. You work with three things: a **payment** (what you want to charge), a **checkout URL** (where the customer pays) and a **webhook** (how you find out it was paid).

1. **You create a payment**, priced in USD or in your store's own currency (EUR, BRL, MXN and more). From the app (a QR or a link), or from your code with one API call.
2. **Cripay answers with a `checkout_url`.** Send the customer there, or open it inside your site.
3. **The customer pays.** They pick a coin and a network, then either scan a QR / copy the exact amount and address from their exchange, or connect their wallet and sign one transaction. The price in crypto is locked while they pay.
4. **Cripay watches the network.** The payment becomes `processing` when the transaction is seen and `confirmed` when it is final (seconds on Solana, Tron and L2s; a few minutes on Ethereum; about ten on Bitcoin).
5. **Cripay tells you.** A signed webhook reaches your server with the full payment; the customer sees a receipt.
6. **The money lands** in your own wallet, in the customer's own transaction, or in your Cripay Wallet on a network where you have no wallet of your own. [Where the money goes](#where-the-money-goes) explains both.

If the customer sends too little, the checkout shows the missing amount and the same address, and the payment completes when the rest arrives. If they send too much, you receive it all. If nothing arrives before the price expires, the payment is `expired` and no money moved.

### Where the money goes

Each live payment goes to one of two places, decided per network when the customer is shown the amount:

| Destination | When | Who holds the money |
| --- | --- | --- |
| **Your own wallet** | You added a payout wallet for that network under *Where you receive* (in an older console, *Settings → Payout wallets*), or an xpub for Bitcoin. | You do. The customer's transfer lands in your wallet, on-chain, with nothing in between. Bitcoin uses a fresh address derived from your xpub for each payment. |
| **Your Cripay Wallet** | You have no payout wallet for that network, or you picked the Cripay Wallet for it under *Where you receive* (in an older console, *Settings → Receiving*). | Cripay keeps it for you. The Cripay Wallet is a custodial balance with one address per network family, shown per coin and network. |

The details, with limits and times, are in [Settlement and payouts](https://docs.cripay.app/docs/guides/settlement-and-payouts).

### Three ways to integrate

| You want to… | Use | Code needed |
| --- | --- | --- |
| Charge in person, invoice a client, take tips, sell a few things | **Payment links and QR codes** from the app | None |
| Add a "Pay with crypto" button to an existing site | **embed.js** | Two lines of HTML |
| Run a store, a SaaS, a platform or an API with its own backend | **The REST API** and **webhooks** | An afternoon |

All three end in the same place: the payment shows up in your activity, the webhook fires, the money reaches your wallet or your Cripay Wallet.

| If you… | Start with | Time |
| --- | --- | --- |
| Have a site and want a "Pay with crypto" button | [Embedded checkout](https://docs.cripay.app/docs/guides/embed) with embed.js | 10 minutes |
| Sell a few products with a store page | [Products](https://docs.cripay.app/docs/guides/products): a page per product, a store page and a cart | 5 minutes |

### What you need before you start

- **An account.** Email or wallet, one minute, no documents.
- **A payout wallet** per network family, to be paid straight to yourself: an EVM address for Ethereum/Base/Arbitrum/Optimism/Polygon/BNB Chain/Avalanche/Plasma/Celo/Arc/Linea/ZKsync Era/Sonic/Unichain/Ink/Kaia/HyperEVM/Sei/Cronos/Injective/Morph/Plume, a Solana address, a Tron address. Set it under *Where you receive* (in an older console, *Settings → Payout wallets*). On a network where you have none, payments land in your Cripay Wallet.
- **For code:** a **test key** (`cpr_test_…`) to build with, a **live key** (`cpr_live_…`) when you go live. Test keys never move real money and come with a simulator, so you can finish the whole integration without owning any crypto.

### Seven words you will meet

| Word | Meaning |
| --- | --- |
| **Payment** | One request to get paid: an amount in USD or your currency, a status, and, once paid, the transaction on chain. |
| **Checkout** | The page where the customer pays. Hosted by Cripay, in your brand, in the customer's language. |
| **Payment link** | A reusable URL that creates a payment each time someone opens it. No code. |
| **Webhook** | An HTTP request Cripay sends to your server when something happens (`payment.confirmed` is the one that matters). Signed, retried, replayable. |
| **Test mode / live mode** | Two separate worlds. Test keys and test payments use test networks and fake money; live keys use real networks and real money. Nothing crosses over. |
| **Settlement** | Where the money ends up: your own wallet, or your Cripay Wallet on a network where you have none. |
| **Fee credit** | Prepaid USD balance the 0.5 % fee is taken from. USD 10 free to start; top up from the app. |
