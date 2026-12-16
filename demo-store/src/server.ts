/**
 * Demo store: products → order → CryptoPay payment (SDK) → embedded checkout → webhook marks the order paid.
 * Env: CRYPTOPAY_API_KEY (cpr_test_…), CRYPTOPAY_API_URL (default http://127.0.0.1:3001),
 *      CRYPTOPAY_CHECKOUT_URL (default http://127.0.0.1:3000, serves /embed.js),
 *      CRYPTOPAY_WEBHOOK_SECRET (whsec_… of an endpoint pointing at this server's /webhooks/cryptopay), PORT (4242).
 */
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { CryptoPay, constructEvent, WebhookSignatureError } from "@cripay/sdk";

const API_URL = process.env.CRYPTOPAY_API_URL ?? "http://127.0.0.1:3001";
const CHECKOUT_URL = process.env.CRYPTOPAY_CHECKOUT_URL ?? "http://127.0.0.1:3000";
const PORT = Number(process.env.PORT ?? 4242);
const cryptopay = new CryptoPay({ apiKey: process.env.CRYPTOPAY_API_KEY ?? "", baseUrl: API_URL });

const PRODUCTS = [
  { sku: "hoodie", name: "Hoodie", price: "45.00" },
  { sku: "cap", name: "Cap", price: "18.00" },
  { sku: "sticker-pack", name: "Sticker pack", price: "6.00" },
];
interface Order { id: string; sku: string; amount: string; status: "pending" | "paid" | "underpaid" | "expired" | "failed"; paymentId: string; checkoutUrl: string; events: string[] }
export const orders = new Map<string, Order>();

const page = (title: string, body: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<script src="${CHECKOUT_URL}/embed.js" defer></script>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;color:#0f172a}a,button{font:inherit}button{background:#2563eb;color:#fff;border:0;border-radius:999px;padding:10px 18px;cursor:pointer}.card{border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:12px 0;display:flex;justify-content:space-between;align-items:center}.pill{display:inline-block;padding:4px 10px;border-radius:999px;background:#f1f5f9;font-size:13px}.paid{background:#dcfce7;color:#166534}</style></head><body>${body}</body></html>`;

const app = new Hono();

app.get("/", (c) => c.html(page("Demo store", `<h1>Demo store</h1><p>Each product creates a CryptoPay payment on the server and opens the embedded checkout. Orders become <b>paid</b> only when the signed <code>payment.confirmed</code> webhook arrives.</p>
${PRODUCTS.map((p) => `<div class="card"><div><b>${p.name}</b><br><span class="pill">$${p.price}</span></div><form method="post" action="/checkout"><input type="hidden" name="sku" value="${p.sku}"><button>Pay with crypto</button></form></div>`).join("")}
<p><a href="/orders">Orders</a></p>`)));

app.post("/checkout", async (c) => {
  const body = await c.req.parseBody();
  const product = PRODUCTS.find((p) => p.sku === String(body.sku));
  if (!product) return c.text("unknown product", 400);
  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const payment = await cryptopay.payments.create(
    { amount: product.price, currency: "USD", merchant_order_id: orderId, description: product.name, success_url: `http://127.0.0.1:${PORT}/orders/${orderId}`, metadata: { sku: product.sku } },
    { idempotencyKey: orderId },
  );
  orders.set(orderId, { id: orderId, sku: product.sku, amount: product.price, status: "pending", paymentId: payment.id, checkoutUrl: payment.checkout_url, events: [] });
  return c.redirect(`/orders/${orderId}`);
});

app.get("/orders", (c) => c.html(page("Orders", `<h1>Orders</h1>${[...orders.values()].map((o) => `<div class="card"><div><b>${o.id}</b> · ${o.sku} · $${o.amount}</div><a href="/orders/${o.id}"><span class="pill ${o.status === "paid" ? "paid" : ""}">${o.status}</span></a></div>`).join("") || "<p>No orders yet.</p>"}<p><a href="/">Store</a></p>`)));

app.get("/orders/:id", (c) => {
  const o = orders.get(c.req.param("id") ?? "");
  if (!o) return c.text("not found", 404);
  return c.html(page(`Order ${o.id}`, `<h1>Order ${o.id}</h1><p>${o.sku} · $${o.amount} · <span class="pill ${o.status === "paid" ? "paid" : ""}" id="status">${o.status}</span></p>
${o.status === "pending" ? `<button id="pay" data-cryptopay-checkout-url="${o.checkoutUrl}" data-cryptopay-success-url="/orders/${o.id}">Pay $${o.amount} with crypto</button> <a href="${o.checkoutUrl}" target="_blank">or open the hosted checkout</a>` : ""}
<h3>Webhook events</h3><ul>${o.events.map((e) => `<li>${e}</li>`).join("") || "<li>none yet</li>"}</ul>
<p><a href="/orders">Orders</a> · <a href="/">Store</a></p>
<script>setInterval(async()=>{const r=await fetch(location.pathname+".json");const j=await r.json();if(j.status!=="pending"){location.reload()}},3000)</script>`));
});
app.get("/orders/:id.json", (c) => { const o = orders.get(c.req.param("id") ?? ""); return o ? c.json(o) : c.text("not found", 404); });

app.post("/webhooks/cryptopay", async (c) => {
  const raw = await c.req.text();
  try {
    const event = constructEvent<{ payment_intent: { id: string; merchant_order_id?: string | null; status: string } }>({ rawBody: raw, signature: c.req.header("x-cryptopay-signature"), timestamp: c.req.header("x-cryptopay-timestamp"), secret: process.env.CRYPTOPAY_WEBHOOK_SECRET ?? "" });
    const order = [...orders.values()].find((o) => o.paymentId === event.data.payment_intent?.id);
    if (order) {
      order.events.push(`${event.type} (${event.id})`);
      if (event.type === "payment.confirmed" || event.type === "payment.overpaid") order.status = "paid";
      else if (event.type === "payment.underpaid") order.status = "underpaid";
      else if (event.type === "payment.expired") order.status = "expired";
      else if (event.type === "payment.failed") order.status = "failed";
    }
    return c.text("ok");
  } catch (e) {
    return c.text((e as Error).message, e instanceof WebhookSignatureError ? 400 : 500);
  }
});

if (process.env.NODE_ENV !== "test") {
  serve({ fetch: app.fetch, port: PORT }, () => console.log(`demo store on http://127.0.0.1:${PORT} (API ${API_URL}, checkout ${CHECKOUT_URL})`));
}
export default app;
