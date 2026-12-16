<?php
// CryptoPay webhook verification (PHP 8+, no dependencies).
declare(strict_types=1);

final class CryptoPayWebhookSignatureError extends RuntimeException {}

function cryptopay_sign_payload(string $secret, int $timestamp, string $rawBody): string
{
    return hash_hmac('sha256', $timestamp . '.' . $rawBody, $secret);
}

/** Returns the decoded event or throws CryptoPayWebhookSignatureError. */
function cryptopay_verify(string $rawBody, ?string $signatureHeader, ?string $timestampHeader, string $secret, int $toleranceSeconds = 300, ?int $now = null): array
{
    if ($timestampHeader === null || !ctype_digit($timestampHeader)) {
        throw new CryptoPayWebhookSignatureError('missing or invalid X-CryptoPay-Timestamp');
    }
    $ts = (int) $timestampHeader;
    $now ??= time();
    if (abs($now - $ts) > $toleranceSeconds) {
        throw new CryptoPayWebhookSignatureError('timestamp outside tolerance');
    }
    $expected = cryptopay_sign_payload($secret, $ts, $rawBody);
    $ok = false;
    foreach (explode(',', (string) $signatureHeader) as $part) {
        $part = trim($part);
        if (str_starts_with($part, 'v1=') && hash_equals($expected, substr($part, 3))) {
            $ok = true; // several v1= values appear for 24 h after a secret rotation
        }
    }
    if (!$ok) {
        throw new CryptoPayWebhookSignatureError('invalid signature');
    }
    return json_decode($rawBody, true, 512, JSON_THROW_ON_ERROR);
}
