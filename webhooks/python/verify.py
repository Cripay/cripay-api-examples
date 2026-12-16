"""CryptoPay webhook verification (Python 3.8+, standard library only)."""
import hashlib
import hmac
import time


class WebhookSignatureError(Exception):
    pass


def sign_payload(secret: str, timestamp: int, raw_body: bytes) -> str:
    return hmac.new(secret.encode(), f"{timestamp}.".encode() + raw_body, hashlib.sha256).hexdigest()


def verify(raw_body: bytes, signature_header: str, timestamp_header: str, secret: str, tolerance_seconds: int = 300, now: int = None) -> dict:
    """Raises WebhookSignatureError; returns the parsed event on success."""
    import json

    try:
        ts = int(timestamp_header)
    except (TypeError, ValueError):
        raise WebhookSignatureError("missing or invalid X-CryptoPay-Timestamp")
    now = int(time.time()) if now is None else now
    if abs(now - ts) > tolerance_seconds:
        raise WebhookSignatureError("timestamp outside tolerance")
    expected = sign_payload(secret, ts, raw_body)
    # Two v1= values may be present for 24 h after a secret rotation.
    candidates = [p.strip()[3:] for p in (signature_header or "").split(",") if p.strip().startswith("v1=")]
    if not any(hmac.compare_digest(c.encode("utf-8"), expected.encode("utf-8")) for c in candidates):
        raise WebhookSignatureError("invalid signature")
    return json.loads(raw_body)
