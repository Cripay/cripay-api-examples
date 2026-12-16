// Self-check: signs a payload like the API does and verifies it (also writes a fixture the Python and PHP samples check against).
import { writeFileSync } from "node:fs";
import { constructEvent, signPayload } from "@cripay/sdk";
const secret = "whsec_example_secret";
const timestamp = 1_780_000_000;
const body = JSON.stringify({ id: "evt_fixture", object: "event", type: "payment.confirmed", created_at: "2026-10-27T00:00:00.000Z", data: { payment_intent: { id: "pay_fixture", merchant_order_id: "ORDER-1", status: "confirmed", amount: "25.00", currency: "USD" } } });
const signature = `v1=${signPayload(secret, timestamp, body)}`;
const event = constructEvent({ rawBody: body, signature, timestamp, secret, now: timestamp });
if (event.data.payment_intent.id !== "pay_fixture") throw new Error("verification failed");
writeFileSync(new URL("../fixture.json", import.meta.url), JSON.stringify({ secret, timestamp, signature, body }, null, 2) + "\n");
console.log("node: signature verified; fixture written");
