<?php
// Minimal CryptoPay webhook receiver: php -S 0.0.0.0:4002 webhook.php
// Env: CRYPTOPAY_WEBHOOK_SECRET=whsec_…
declare(strict_types=1);
require __DIR__ . '/verify.php';

$raw = file_get_contents('php://input');
try {
    $event = cryptopay_verify($raw, $_SERVER['HTTP_X_CRYPTOPAY_SIGNATURE'] ?? null, $_SERVER['HTTP_X_CRYPTOPAY_TIMESTAMP'] ?? null, getenv('CRYPTOPAY_WEBHOOK_SECRET') ?: '');
} catch (CryptoPayWebhookSignatureError $e) {
    http_response_code(400);
    echo $e->getMessage();
    exit;
}
// Act only on events of the mode this receiver is wired for, and only once per event id
// (retries and replays redeliver the same id; keep the ids in your database in production).
$expectedMode = getenv('CRYPTOPAY_MODE') ?: 'test';
$seenFile = sys_get_temp_dir() . '/cryptopay-webhook-seen';
$seen = file_exists($seenFile) ? file($seenFile, FILE_IGNORE_NEW_LINES) : [];
if (($event['mode'] ?? null) !== $expectedMode || in_array($event['id'], $seen, true)) {
    http_response_code(200);
    echo 'ignored';
    exit;
}
file_put_contents($seenFile, $event['id'] . PHP_EOL, FILE_APPEND);
if ($event['type'] === 'payment.confirmed') {
    error_log('paid ' . $event['data']['payment_intent']['id'] . ' ' . ($event['data']['payment_intent']['merchant_order_id'] ?? ''));
}
http_response_code(200);
echo 'ok';
