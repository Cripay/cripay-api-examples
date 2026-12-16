/**
 * Smoke test against a local API in test mode: registers a webhook endpoint pointing at this
 * store, creates an order, simulates the payment outcome through the API, and waits for the
 * signed webhook to mark the order paid. Env: CRYPTOPAY_API_KEY (test key), CRYPTOPAY_API_URL.
 */
import { CryptoPay } from "@cripay/sdk";
import { serve } from "@hono/node-server";

const API_URL = process.env.CRYPTOPAY_API_URL ?? "http://127.0.0.1:3001";
const PORT = Number(process.env.PORT ?? 4243);
const cryptopay = new CryptoPay({ apiKey: process.env.CRYPTOPAY_API_KEY ?? "", baseUrl: API_URL });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 1) a webhook endpoint for this process (secret returned once)
const endpoint = await cryptopay.webhookEndpoints.create({ url: `http://127.0.0.1:${PORT}/webhooks/cryptopay`, enabled_events: ["payment.confirmed", "payment.underpaid", "payment.expired"] });
process.env.CRYPTOPAY_WEBHOOK_SECRET = endpoint.secret;
process.env.NODE_ENV = "test";
const { default: app, orders } = await import("./server.js");
const server = serve({ fetch: app.fetch, port: PORT });
console.log(`store listening on ${PORT}; webhook endpoint ${endpoint.id}`);

// 2) an order through the store's own checkout route
const res = await app.request("/checkout", { method: "POST", body: new URLSearchParams({ sku: "cap" }), headers: { "content-type": "application/x-www-form-urlencoded" } });
const orderId = res.headers.get("location")!.split("/").pop()!;
const order = orders.get(orderId)!;
console.log(`order ${orderId} → payment ${order.paymentId} (${order.status})`);

// 3) simulate the payer paying (test mode) and wait for the webhook to flip the order
await cryptopay.test.simulatePayment(order.paymentId, { outcome: "success" });
for (let i = 0; i < 40 && order.status !== "paid"; i++) await sleep(1000);
console.log(`order ${orderId} is ${order.status}; events: ${order.events.join(", ")}`);
server.close();
await cryptopay.webhookEndpoints.delete(endpoint.id);
if (order.status !== "paid") { console.error("the webhook did not arrive (is the worker/dispatcher running with RUN_INDEXER=true?)"); process.exit(1); }
console.log("\x1b[42m\x1b[30m  DEMO STORE OK — payment created with the SDK, confirmed by a signed webhook  \x1b[0m");
process.exit(0);
