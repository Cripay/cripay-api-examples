# Add a crypto swap and bridge to your site or app

The swap widget is the swap on [cripay.app/swap](https://cripay.app/swap), on your own pages. Your users swap and bridge coins between networks with no account: their wallet signs, or they send to an address made for that swap. Several routes, run by third parties, are asked at once and sorted by the total cost to the user. The coins never pass through Cripay. Before the wallet sees a transaction, Cripay checks it the same way as on its own page: the route's contracts, the amounts and who receives.

## Copy and paste

This is the whole block. Paste it into any page that accepts HTML with scripts:

```html
<script src="https://cripay.app/widget/swap.js" defer></script>
<cripay-swap publishable-key="cpk_live_…"></cripay-swap>
```

The console writes it for you, with your own key in it. Open [**Your website**](https://cripay.app/app/website), choose the swap, type the address of your site, try it and copy the code. The key is created when you copy the code, once, and works only on the site you typed. The same screen says where to paste the code on each kind of site and writes a message for whoever runs yours. The rest of this page covers the key, the settings and building your own interface.

## 1. Create a publishable key

The key in the block above is a publishable key. **Your website** creates one when you copy the code, and is where you set its colors and your commission. To see your keys, add a site or create another key, open **Developers → Keys → Swap keys** in the console. With more than one key, **Your website** stays on the first one you made and lets you choose another at the top. The key starts with `cpk_live_` or `cpk_test_`. A publishable key is meant for a web page:

- it works only from the **allowed origins** you list: `https://shop.example`, or `https://*.shop.example` for every subdomain. A test key also works from `http://localhost` on any port;
- it can quote, build and follow swaps, and nothing else in your account;
- each swap it builds comes with a client secret, which only that browser gets.

A test key's swaps are simulated. The quotes are real, but there is nothing to sign, and the swap succeeds about four seconds later. Use it to build your integration without funds.

## 2. Add it to a page

With a script tag, which defines the `<cripay-swap>` element:

```html
<script src="https://cripay.app/widget/swap.js" defer></script>
<cripay-swap publishable-key="cpk_live_…" theme="dark" from="base:USDC" to="solana:USDC"></cripay-swap>
```

Or as a plain iframe, for a page that cannot run scripts:

```html
<iframe src="https://cripay.app/widget/swap?key=cpk_live_…&theme=dark" style="width:100%;height:720px;border:0;color-scheme:normal" allow="clipboard-write"></iframe>
```

If a visitor reloads your page with a swap under way, the widget goes back to following it instead of showing the form again. That browser keeps the swap's id and client secret, for your key on your site, until the swap ends and for one day at most.

The element sizes itself to its content. The attributes override the key's settings in the console:

| Attribute | Value |
| --- | --- |
| `publishable-key` | your `cpk_…` key, required |
| `theme` | `light`, `dark` or `auto` |
| `accent`, `background` | a color, `#2563eb` |
| `radius` | corner radius in pixels, 0 to 24 |
| `from`, `to` | the first pair shown, `network:COIN`, for example `base:USDC` |
| `networks` | the networks offered, comma separated: `base,arbitrum,solana` |
| `amount` | the amount suggested, in the coin paid: `50` |
| `to-fixed` | the coin of `to` cannot be changed |
| `tokens` | which of the key's own tokens to show, `network:ADDRESS`, comma separated |
| `own-tokens-only` | only the key's own tokens can be received |
| `locale` | `en`, `es`, `pt`, `de`, `fr`, `id`, `ru`, `tr` or `vi` |

The element tells your page what happens:

```js
const el = document.querySelector("cripay-swap");
el.addEventListener("cripay:swap-started", (e) => console.log("signed", e.detail.id));
el.addEventListener("cripay:swap-final", (e) => console.log(e.detail.swap.status)); // success, refunded, failed or expired
el.addEventListener("cripay:error", (e) => console.log(e.detail.code)); // origin_not_allowed, swap_widget_unavailable…
```

The iframe names the page that frames it from the browser's own record, never from a parameter. The API refuses the key when that page is not on the key's allowed origins.

## Offer your own token

If you launched a token, or want to sell one that is not on our list, the widget can offer it. It works by network and address, never by symbol: anybody can call a token anything.

Add the token to the key in the console: its network and its address, up to 20 tokens. Cripay reads its name, symbol, decimals and logo from the network and tries a purchase and a sale of about USD 10 without sending anything. Then name it in the snippet:

```html
<cripay-swap publishable-key="cpk_live_…" to="solana:YOUR_MINT" to-fixed amount="50"></cripay-swap>
```

Your visitors pay with any coin on our list. With an iframe the same settings are `to`, `to_fixed=1`, `amount`, `tokens` and `own_tokens_only=1` in its address.

- **Networks:** Solana, TON and most EVM networks we list (Ethereum, Base, BNB Chain, Arbitrum, Polygon…). Tokens still on their launch curve are included, except on TON. [`GET /v1/swaps/assets`](https://docs.cripay.app/docs/reference/swaps/swapsAssets.list) marks them with `tokens: true`. On the others the answer says `network_not_supported`, or `network_paused` while we have closed tokens on one for a time.
- **What is refused:** a token that cannot be sold back, that takes more than 10 % on each transfer, that arrives frozen or that loses more than 30 % between buying and selling; and tokenised shares. The answer names the reason in `refusal.code`.
- **What the buyer sees:** "not verified", the whole address, and what the contract allows, for example freezing tokens or creating more. From 5 % of price impact there is a strong warning, and from 15 % the route is not offered.
- **Price:** a token with no reference price shows an estimate, from what it buys and sells for at that moment.
- **Fees:** they are taken in the known coin of the pair, never in your token. Two custom tokens cannot be swapped for each other.
- **On TON:** your token is bought and sold only against TON's own coins, not from another network. When it is bought, Cripay's fee travels as a separate message, so it is charged even if the swap does not go through. The widget says so, with the amount, before the wallet signs (`fee_on_failure` on the route and on the swap). Your own commission, if you set one, travels the same way. If the swap did not go through, that wallet's next purchase of the same token within 24 hours, paid with any coin of TON, has the fees taken off, once and by their value: Cripay's anywhere (`fee_credited`), and yours on the sites of the same business (`integrator_fee_credited`).
- **On TON, a swap that stops halfway:** some routes go through a coin in between (`middle_coin` on the route and on the swap). If the price moves halfway, that coin arrives instead of your token, and the one sent does not come back. The widget says so before the wallet signs. If it happens, the swap ends `failed`, `received_instead` says how much arrived, and the widget offers to buy your token with it.

To look a token up from your code, use [`GET /v1/swaps/tokens`](https://docs.cripay.app/docs/reference/swaps/swapTokens.retrieve), or `client.tokens({ address, chain })` in `@cripay/swap`. Its name, symbol and logo are written by whoever made it: show them as plain text next to the address. A publishable key can look up only its own tokens; a secret key, any.

A link to cripay.app/swap can open with a token chosen: `https://cripay.app/swap?to=solana:YOUR_MINT`.

## 3. Or build your own interface

Three calls make a swap: a quote, the swap with the steps its wallet signs, and each step's transaction hash or signature once it is sent. From your server, use a secret key with the `swaps:read` and `swaps:write` scopes, and send the user's IP address as `end_user_ip`: the same region rules apply to it.

REST:

```bash
curl https://api.cripay.app/v1/swaps/quotes \
  -H "Authorization: Bearer cpr_live_…" \
  -H "Content-Type: application/json" \
  -d '{"from_chain":"base","from_asset":"USDC","to_chain":"arbitrum","to_asset":"USDC","amount":"100"}'

curl https://api.cripay.app/v1/swaps \
  -H "Authorization: Bearer cpr_live_…" \
  -H "Content-Type: application/json" \
  -d '{"from_chain":"base","from_asset":"USDC","to_chain":"arbitrum","to_asset":"USDC","amount":"100","route":"rt_…","sender":"0x…","end_user_ip":"203.0.113.7"}'
```

SDK:

```ts
// npm install @cripay/swap
import { createSwapClient, executeSteps } from "@cripay/swap";

const client = createSwapClient({ publishableKey: "cpk_live_…" });
const pair = { from_chain: "base", from_asset: "USDC", to_chain: "arbitrum", to_asset: "USDC", amount: "100" };
const quote = await client.quote(pair); // routes sorted by total cost, lowest first
const route = quote.routes.find((r) => r.executable);
if (!route) throw new Error("no route");
const [sender] = await window.ethereum.request({ method: "eth_requestAccounts" });
const swap = await client.create({ ...pair, route: route.route, sender });
await executeSteps(client, swap, { evm: window.ethereum });
const final = await client.waitForFinal(swap);
```

`@cripay/swap`, the TypeScript client the widget uses, signs the steps in order with any EIP-1193 wallet or a Solana Wallet Standard wallet, skips an approval the allowance already covers, and reports each transaction.

A route can stop being available between the quote and the swap: `POST /v1/swaps` then answers `swap_route_unavailable`, `swap_cost_too_high` or `swap_provider_unavailable`. Quote again with that route's id in `without_routes`, take the next one, and show its amount before the wallet signs. The widget does this by itself.

A route with `gasless_available` can also go without gas (`gasless: true` on `POST /v1/swaps`). The network fee then comes out of the amount, so a little less arrives. Quote with `gasless: true` first and show that minimum.

Each step's hash goes to `POST /v1/swaps/{id}/transactions`, and a signed message to `POST /v1/swaps/{id}/signatures`. A secret key can also list your swaps and use `Idempotency-Key`. The endpoints are in the [API reference](https://docs.cripay.app/docs/reference/swaps/swapsQuotes.create).

## Your commission

Your commission is your own fee on your users' swaps. Set up to 1 % on the key, and where you receive it: an EVM address, a Solana wallet, a TON wallet or several. The routes that can pay one of them are offered first and, within one network, one that pays you right away goes ahead unless it costs the buyer over 0.10 % more, the network's fee included. On some pairs your commission may not be charged: when no route can pay it, when one that cannot gives the buyer over 2 % more, or when the route skips the fees of a very small swap: then the swap says 0. Each route of the quote says it (`pays_integrator_fee`). Nor is it charged when the wallet that swaps is the one that receives it. The user sees it as its own line before signing, with your business name. A secret key can also send `integrator_fee_bps`, `integrator_fee_recipient`, `integrator_fee_recipient_solana` and `integrator_fee_recipient_ton` on each request.

When it reaches you depends on the pair. On swaps within Solana, and on purchases of your own token on TON, it arrives in the same transaction. On the routes paid to your Ethereum address (the EVM address), it sometimes arrives right away and sometimes builds up in a balance in USDC in the name of that address. Write to us to withdraw it: that takes a signature from the address. So use a wallet of your own that can sign, not an exchange's address: without a signature, what builds up cannot be withdrawn. The console shows what your commission earned under **Your website**, inside **Swap**: what reached you, each payment with its transaction, and what is in that balance.

The Solana wallet is paid on swaps within Solana, in the same transaction the person signs. It must already hold an account of the coin the commission is paid in: USDC, USDT, or some SOL for a commission in SOL. Where it does not, that swap carries no commission, and nobody pays to open the account.

The TON wallet is paid when someone buys a token of your own on TON with GRAM (`TON` in the API) or USDT. It is zero when they sell it, and between GRAM and USDT. Use a wallet of your own, not an exchange's deposit address. If it has never held USDT, purchases paid in USDT carry no commission. Because the buyer pays it even if the swap does not go through, your commission on a token stops when, within 24 hours, purchases by three or more wallets fail and they are more than a third of all. It comes back by itself, and the console tells you (`fee_paused`).

Cripay's own fee stays the same: 0.25 %, or 0.10 % between dollar stablecoins.

## Powered by Cripay

The widget always shows "Powered by Cripay" under the swap. It takes your colors and your commission, and no setting removes that line. For a design of your own, build your interface as in step 3.

## Limits and controls

Each key, and each address under it, has a rate limit. The [swap widget guide](https://docs.cripay.app/docs/guides/swap-widget) has the current numbers. Every swap goes through the same controls as Cripay's own page:

- the sender and the recipient are screened against sanctions lists;
- some regions are blocked;
- each transaction is checked before the wallet sees it.

Your webhook endpoints receive `swap.succeeded`, `swap.refunded` and `swap.failed` for the swaps your keys build.
