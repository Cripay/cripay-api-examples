// Minimal CryptoPay webhook receiver (Node 18+, no framework).
// Env: CRYPTOPAY_WEBHOOK_SECRET=whsec_… (shown once when the endpoint is created), PORT (default 4000).
import { createServer } from "node:http";
import { constructEvent, WebhookSignatureError } from "@cripay/sdk";

const secret = process.env.CRYPTOPAY_WEBHOOK_SECRET ?? "";
// Only act on events of the mode this receiver is wired for (test endpoints get test events, but check anyway).
const expectedMode = process.env.CRYPTOPAY_MODE ?? "test";
// Retries and replays redeliver the same event id: remember what you already handled (use your database in production).
const handled = new Set();
createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/webhooks/cryptopay") { res.writeHead(404).end(); return; }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    try {
      const event = constructEvent({ rawBody: Buffer.concat(chunks), signature: req.headers["x-cryptopay-signature"], timestamp: req.headers["x-cryptopay-timestamp"], secret });
      if (event.mode !== expectedMode) { console.log("ignored", event.id, "mode", event.mode); res.writeHead(200).end("ignored"); return; }
      if (handled.has(event.id)) { res.writeHead(200).end("duplicate"); return; }
      handled.add(event.id);
      switch (event.type) {
        case "payment.confirmed": console.log("paid", event.data.payment_intent.id, event.data.payment_intent.merchant_order_id); break;
        case "payment.underpaid": console.log("underpaid, remaining", event.data.payment_intent.remaining_units); break;
        case "payment.expired": console.log("expired", event.data.payment_intent.id); break;
        default: console.log("event", event.type);
      }
      res.writeHead(200).end("ok"); // acknowledge fast; do slow work after responding
    } catch (e) {
      res.writeHead(e instanceof WebhookSignatureError ? 400 : 500).end(e.message);
    }
  });
}).listen(Number(process.env.PORT ?? 4000), () => console.log("listening on", process.env.PORT ?? 4000));
