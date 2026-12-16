"""Minimal CryptoPay webhook receiver (standard library). Env: CRYPTOPAY_WEBHOOK_SECRET, PORT (default 4001)."""
import os
from http.server import BaseHTTPRequestHandler, HTTPServer

from verify import WebhookSignatureError, verify

SECRET = os.environ.get("CRYPTOPAY_WEBHOOK_SECRET", "")
EXPECTED_MODE = os.environ.get("CRYPTOPAY_MODE", "test")  # act only on events of the mode this receiver is wired for
HANDLED: set[str] = set()  # retries and replays redeliver the same event id; use your database in production


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/webhooks/cryptopay":
            self.send_response(404); self.end_headers(); return
        raw = self.rfile.read(int(self.headers.get("content-length", "0")))
        try:
            event = verify(raw, self.headers.get("x-cryptopay-signature", ""), self.headers.get("x-cryptopay-timestamp", ""), SECRET)
        except WebhookSignatureError as e:
            self.send_response(400); self.end_headers(); self.wfile.write(str(e).encode()); return
        if event.get("mode") != EXPECTED_MODE or event["id"] in HANDLED:
            self.send_response(200); self.end_headers(); self.wfile.write(b"ignored"); return
        HANDLED.add(event["id"])
        if event["type"] == "payment.confirmed":
            print("paid", event["data"]["payment_intent"]["id"], event["data"]["payment_intent"].get("merchant_order_id"))
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "4001"))
    print("listening on", port)
    HTTPServer(("", port), Handler).serve_forever()
