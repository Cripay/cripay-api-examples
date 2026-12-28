# Cripay API examples

Working, copy-paste examples for [Cripay](https://cripay.app), a crypto payment gateway: accept USDT, USDC and Bitcoin payments, verify webhooks, and add a crypto swap widget to any website.

## Guides

- [Accept crypto payments on your server](guides/accept-crypto-payments.md): a test payment and a verified webhook in five minutes, with curl, Node, Python or PHP, then the whole payment flow.
- [Add a crypto swap and bridge to your site or app](guides/swap-widget-and-api.md): the widget, its settings, your own token, your commission and the API behind it.

## Examples

- [`swap-widget/`](swap-widget/): a crypto swap and bridge widget for any website, in two lines of HTML.
- [`token-website/`](token-website/): a one-page website template for your own token, in plain HTML, with a buy box where visitors buy it with SOL, ETH, USDC or another listed coin, straight to their own wallet.
- [`payment-button/`](payment-button/): a crypto payment button, buy button and cart for any website in plain HTML, with paste steps for Shopify, WordPress, Wix and Next.js.
- [`webhooks/`](webhooks/): verify Cripay's signed webhooks in Node, Python and PHP.
- [`demo-store/`](demo-store/): a one-file store that creates a payment on the server, opens the embedded checkout and marks the order paid from the signed webhook.

Cripay charges the merchant 0.5% per payment, with no monthly fee. Payments go straight to the merchant's own payout wallet on networks where it set one; on other networks they go to its Cripay Wallet, which is custodial. The swap costs 0.25%, or 0.10% between dollar stablecoins, and Cripay never holds the coins.

Docs: [docs.cripay.app](https://docs.cripay.app/docs) · API reference: [docs.cripay.app/docs/reference](https://docs.cripay.app/docs/reference) · For AI assistants: [cripay.app/llms.txt](https://cripay.app/llms.txt)

MIT licensed, see [LICENSE](LICENSE).
