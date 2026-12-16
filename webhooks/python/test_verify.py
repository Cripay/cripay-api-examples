"""Checks the Python verifier against the fixture signed by the Node SDK (run `pnpm --filter cryptopay-webhook-node test` first)."""
import json
import os

from verify import WebhookSignatureError, verify

fx = json.load(open(os.path.join(os.path.dirname(__file__), "..", "fixture.json")))
event = verify(fx["body"].encode(), fx["signature"], str(fx["timestamp"]), fx["secret"], now=fx["timestamp"])
assert event["data"]["payment_intent"]["id"] == "pay_fixture"
try:
    verify(fx["body"].replace("pay_fixture", "pay_other").encode(), fx["signature"], str(fx["timestamp"]), fx["secret"], now=fx["timestamp"])
    raise SystemExit("tampered body accepted")
except WebhookSignatureError:
    pass
try:
    verify(fx["body"].encode(), fx["signature"], str(fx["timestamp"]), fx["secret"], now=fx["timestamp"] + 301)
    raise SystemExit("stale timestamp accepted")
except WebhookSignatureError:
    pass
print("python: signature verified against the Node fixture")
