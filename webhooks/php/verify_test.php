<?php
declare(strict_types=1);
require __DIR__ . '/verify.php';
$fx = json_decode(file_get_contents(__DIR__ . '/../fixture.json'), true, 512, JSON_THROW_ON_ERROR);
$event = cryptopay_verify($fx['body'], $fx['signature'], (string) $fx['timestamp'], $fx['secret'], 300, $fx['timestamp']);
if ($event['data']['payment_intent']['id'] !== 'pay_fixture') { fwrite(STDERR, "verification failed\n"); exit(1); }
try { cryptopay_verify(str_replace('pay_fixture', 'pay_other', $fx['body']), $fx['signature'], (string) $fx['timestamp'], $fx['secret'], 300, $fx['timestamp']); fwrite(STDERR, "tampered body accepted\n"); exit(1); } catch (CryptoPayWebhookSignatureError $e) {}
try { cryptopay_verify($fx['body'], $fx['signature'], (string) $fx['timestamp'], $fx['secret'], 300, $fx['timestamp'] + 301); fwrite(STDERR, "stale timestamp accepted\n"); exit(1); } catch (CryptoPayWebhookSignatureError $e) {}
echo "php: signature verified against the Node fixture\n";
