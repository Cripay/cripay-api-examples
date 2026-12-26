# Crypto swap widget for any website

This example puts the Cripay swap widget on any web page with one script tag and one HTML element. Your visitors swap coins and bridge them between networks from their own wallet, with no account: Cripay compares several liquidity routes and picks the best one, the route with the lowest total cost among the routes it quotes, and the user can choose another.

```html
<script src="https://cripay.app/widget/swap.js" defer></script>
<cripay-swap publishable-key="cpk_live_YOUR_PUBLISHABLE_KEY" theme="dark" from="base:USDC" to="solana:USDC"></cripay-swap>
```

Replace `cpk_live_YOUR_PUBLISHABLE_KEY` with your own key ([how to get one](#get-a-publishable-key)). The widget needs your key: with the placeholder it loads, then says "This swap is not available". [`index.html`](index.html) is the same page with a comment on each option.

## What it costs

- Cripay's fee is **0.25% on swaps**, and **0.10% when a dollar stablecoin goes to a dollar stablecoin**, on one network or between two.
- Before signing, the user sees each route's cost, the network fee, Cripay's fee and the total.
- Your visitors need no Cripay account.

## Who holds the coins

The user's own wallet signs, or the user sends to an address made for that swap; Cripay never holds the coins. Before the wallet sees a transaction, Cripay checks the contracts it calls, the amounts and who receives.

## Your own fee (optional)

Set a fee of up to 1% on the key in the console, and the wallet that receives it. It is charged on the routes that can pay a second recipient; on the other routes your fee is 0, and each route of the quote says which. The user sees your fee as its own line before signing, with your business name. Cripay's own fee stays the same: 0.25%, or 0.10% between dollar stablecoins.

## Your colors

The widget always shows "Powered by Cripay" under the swap. It takes your site's look: `theme` (`light`, `dark` or `auto`) and `accent` and `background` with any colour. For a fully custom design, build your own interface on the [swap API](https://cripay.app/developers/swap-api) or the `@cripay/swap` TypeScript client.

## Get a publishable key

In the [Cripay console](https://cripay.app/app), open **Developers** and create a swap widget key. It starts with `cpk_live_` or `cpk_test_`.

- List the origins allowed to use it: `https://shop.example`, or `https://*.shop.example` for every subdomain. The key works only from those origins.
- A publishable key is meant for a web page: it can quote, build and follow swaps, and nothing else in your account.
- A `cpk_test_` key also works from `http://localhost` on any port. Its quotes are real and its swaps are simulated: there is nothing to sign, and the swap succeeds about four seconds later. Use it to build your integration without funds.

## Options

The attributes override the key's settings in the console.

| Attribute | Value |
| --- | --- |
| `publishable-key` | your `cpk_…` key, required |
| `theme` | `light`, `dark` or `auto` |
| `accent`, `background` | a colour, `#2563eb` |
| `radius` | corner radius in pixels, 0 to 24 |
| `from`, `to` | the first pair shown, `network:COIN`, for example `base:USDC` |
| `networks` | the networks offered, comma separated: `base,arbitrum,solana` |
| `locale` | `en`, `es`, `pt`, `de`, `fr`, `id`, `ru`, `tr` or `vi` |

The element sizes itself to its content and tells your page what happens:

```js
const el = document.querySelector("cripay-swap");
el.addEventListener("cripay:swap-started", (e) => console.log("signed", e.detail.id));
el.addEventListener("cripay:swap-final", (e) => console.log(e.detail.swap.status)); // success, refunded, failed or expired
el.addEventListener("cripay:error", (e) => console.log(e.detail.code)); // origin_not_allowed, swap_widget_unavailable…
```

For a page that cannot run scripts, use a plain iframe:

```html
<iframe src="https://cripay.app/widget/swap?key=cpk_live_YOUR_PUBLISHABLE_KEY&theme=dark" style="width:100%;height:640px;border:0" allow="clipboard-write"></iframe>
```

## Paste it into WordPress

1. Add your site's address (for example `https://yoursite.com`) to the key's allowed origins in the console.
2. Open the page or post in the WordPress block editor.
3. Add a **Custom HTML** block (the `+` button, then search for "Custom HTML").
4. Paste the two lines above with your key, then preview and publish.

If WordPress removes the `<script>` tag when you save, paste the iframe version instead.

## Paste it into any HTML site

1. Add the page's origin to the key's allowed origins.
2. Paste the `<script>` tag once per page, in `<head>` or before `</body>`.
3. Paste the `<cripay-swap>` element where the widget should appear.

## Try this folder locally

```bash
cd swap-widget
python3 -m http.server 8000
# then open http://localhost:8000
```

Put a `cpk_test_` key in `index.html` to see real quotes and simulated swaps from `http://localhost`.

What we saw on 26 December 2026, serving `index.html` locally with the placeholder key: `swap.js` defined `<cripay-swap>`, which loaded a 640-pixel frame from cripay.app with the key, theme and pair set. The frame showed "This swap is not available. This swap works inside the site that shows it." The docs give no demo key, so quotes appear only with your own key, from an allowed origin.

## Limits and controls

- A publishable key can make 600 quotes and 120 swaps every 10 minutes, and each user's IP address 30 quotes and 10 swaps.
- The sender and the recipient are screened against sanctions lists, some regions are blocked, and each transaction is checked before the wallet sees it.
- Your webhook endpoints receive `swap.succeeded`, `swap.refunded` and `swap.failed` for the swaps your keys build. To verify them, see [`../webhooks`](../webhooks).

## Networks

Tron, Solana, Base, Polygon, BNB Chain, Arbitrum, Optimism, Ethereum, Avalanche, Plasma, TON, Celo, Arc, Linea, Sonic, Unichain, Kaia, HyperEVM, Sei, ZKsync Era, Ink, Cronos, Injective, Morph, Plume, Litecoin, Dogecoin, XRP Ledger, Stellar, Sui, Aptos, NEAR, Bitcoin, and Robinhood Chain. When no route serves a pair, the widget says so.

## More

- [Swap widget guide](https://docs.cripay.app/docs/guides/swap-widget)
- [Crypto swap widget for your site](https://cripay.app/developers/swap-widget)
- [Swap API](https://cripay.app/developers/swap-api), to build your own interface
- [What a swap costs, measured](https://docs.cripay.app/docs/guides/swap-costs)
- [Cripay Swap](https://cripay.app/swap)
