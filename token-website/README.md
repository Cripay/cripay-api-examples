# Token website template with a buy box

A one-page website for a token you created, in plain HTML. It has your token's name, a short description, its address with a copy button, a links section, and the Cripay swap widget set to your token. Visitors buy your token right on the page: they pay with SOL, ETH, USDC or another coin on Cripay's list, and receive your token in their own wallet.

```html
<script src="https://cripay.app/widget/swap.js" defer></script>
<cripay-swap publishable-key="cpk_live_YOUR_PUBLISHABLE_KEY" to="solana:YOUR_TOKEN_ADDRESS" to-fixed theme="dark"></cripay-swap>
```

[`index.html`](index.html) is the whole page: one file, no build step and no dependencies besides `swap.js`. Replace everything that starts with `YOUR` ([how to get a key and add your token](#get-a-publishable-key-and-add-your-token)). The widget needs your key: with the placeholder it loads, then says "This swap is not available".

## Your token needs an open market

The widget buys in markets that already exist. People must already be able to buy and sell your token, on an exchange of its network or on its bonding curve. With no open market there is no quote, and the console does not take the token.

It also does not list your token anywhere, add liquidity, sell the tokens you hold or set a price. When you add a token, Cripay quotes a purchase and a sale of about USD 10 and simulates both, without sending anything. A token is not offered when it cannot be sold back, when buying and selling it straight back loses more than 30%, or when it takes more than 10% on each transfer.

## Get a publishable key and add your token

1. Copy your token's address from its page on the network's block explorer, whole. On Solana it is also called the mint; on the other networks, the contract.
2. In the [Cripay console](https://cripay.app/app), open **Your website** and choose **Swap**. Write the site the page goes on: the swap works only on the sites you write there.
3. Where it asks "Which coin do you want them to buy?", choose **My coin**, pick the network or leave "Find it from the address", paste the address and press **Find my coin**. It takes about ten seconds, and up to half a minute on TON. If the address exists on several networks, it asks you to pick one.
4. Compare the name and the whole address, read the warnings buyers will see, and press **Yes, this is my coin**.
5. Set your own commission if you want one (see [What it costs](#what-it-costs)).
6. Copy the code. The key in it starts with `cpk_live_` and is created when you copy the code. Put that key and your token's address in `index.html`.

One key holds up to 20 tokens. To manage keys yourself (more sites, your fee, the look), open **Developers** in the console and go to the swap widget.

A `cpk_test_` key also works from `http://localhost` on any port. Its quotes are real and its swaps are simulated: nothing is signed and no funds move.

## Attributes

The code the console writes does not name your token: what you choose in the console reaches your site, so a change there needs no second paste. If you write the page yourself, as here, you can set these in the code. They win over what the console has.

| Attribute | Value |
| --- | --- |
| `publishable-key` | your `cpk_…` key, required |
| `to` | your token, `network:ADDRESS`, once it is on your key |
| `to-fixed` | visitors cannot change the token they receive |
| `amount` | the amount suggested, in the coin they pay with: `50` |
| `tokens` | which of the tokens on your key to show, `network:ADDRESS`, comma separated |
| `own-tokens-only` | only the tokens on your key can be received |
| `theme` | `light`, `dark` or `auto` |
| `accent`, `background` | a colour, `#7c5cff` |
| `radius` | corner radius in pixels, 0 to 24 |
| `locale` | `en`, `es`, `pt`, `de`, `fr`, `id`, `ru`, `tr` or `vi` |

With `to-fixed` or `own-tokens-only`, the swap only buys. Without them, visitors can also sell your token there.

The network part of `to`:

| Network | `to` |
| --- | --- |
| Solana | `solana:YOUR_MINT` |
| TON | `ton:YOUR_JETTON_ADDRESS` |
| Ethereum | `ethereum:0x…` |
| Base | `base:0x…` |
| BNB Chain | `bnb:0x…` |
| Arbitrum | `arbitrum:0x…` |
| Polygon | `polygon:0x…` |
| Optimism | `optimism:0x…` |
| Avalanche | `avalanche:0x…` |

For a page that cannot run scripts, the same settings go in an iframe's address: `to`, `to_fixed=1`, `amount`, `tokens` and `own_tokens_only=1`. The iframe version is in a comment in `index.html`.

## Networks

- **Served:** Solana, TON, Ethereum, Base, BNB Chain, Arbitrum, Polygon, Optimism and Avalanche, and other networks compatible with Ethereum. A token still on its bonding curve works when a route serves it.
- **On TON:** visitors pay with GRAM or USDT on TON, not from another network. Cripay's fee and your commission are charged even if the swap does not go through; if that happens, both come off that visitor's next swap of the pair on your site within 24 hours. A token still on its bonding curve is not served there.
- **Not supported:** Tron, Sui, Aptos, Stellar, XRP Ledger and NEAR.
- **Not offered:** the tokens of Robinhood Chain, and tokenised shares on any network.

## What it costs

- **Cripay:** 0.25% of each swap.
- **You (optional):** a commission of your own, from 0 to 1%, paid to an address on Ethereum or a compatible network, to a Solana wallet, or to both, each for its own swaps. For a token on TON, to a TON wallet, and only on purchases.
- **The route and the network:** they depend on the token and the amount, and are part of the total the visitor sees before signing.

The Solana wallet is paid on swaps within Solana, and it must already hold the coin the commission is paid in: USDC, USDT or SOL. If it does not, or if a route cannot pay you, your commission on that swap is zero. Fees are taken in the known coin of the pair, never in your token. Visitors need no Cripay account, and there is nothing to pay to set it up.

## Who holds the coins

The visitor's own wallet signs, or the visitor sends to an address made for that swap. The coins never pass through Cripay or through you. The visitor buys from the market where your token trades, so you do not receive the money from each purchase: you receive only your commission, on the routes that can pay it.

## What buyers see

The swap shows your token's whole address and says that Cripay has not verified it. When they apply, these warnings appear too: someone can freeze the tokens, take them or create more; the token charges on every transfer, and how much; its name looks like a known coin's; it has little liquidity or still trades on its bonding curve; the amount moves the price 5% or more. From 15% of movement in the price, the route is not offered. You cannot turn these warnings off.

The widget always shows "Powered by Cripay" under the swap. It takes your colours and your commission, and no setting removes that line.

## Before you ship

- Search `index.html` for `YOUR` and replace every match: the name, the symbol, the description, the key, the address and the links. Delete the links you do not use.
- Use the same address in the address box and in the widget's `to`. Copy it from the explorer, not from a chat or a screenshot, and compare the name: an address that exists but is another token would sell that one.
- Write in the console every domain the page is served from. If you move to another domain, add it there; the code stays the same.
- Try it with a `cpk_test_` key on `http://localhost` first, then put the `cpk_live_` key in and open the published page to see it working.
- The logo in the swap comes from your token's own data on its network, not from the page or the console: a PNG, JPEG, WebP or GIF at a public address, 1 MB at most and no more than 2048 pixels a side, never an SVG.
- Wix and Google Sites do not take this code. For those, and for social media, press "Copy its link" on your coin in the console: it opens the swap on Cripay's page with your coin chosen. Your commission is not charged there.

## Try this folder locally

```bash
cd token-website
python3 -m http.server 8000
# then open http://localhost:8000
```

Put a `cpk_test_` key and your token's address in `index.html` to see real quotes and simulated swaps from `http://localhost`.

What we saw on 27 December 2026, serving `index.html` locally with the placeholder key: `swap.js` defined `<cripay-swap>`, which loaded a 640-pixel frame from cripay.app with the key, the colours, `to=solana:YOUR_TOKEN_ADDRESS` and `to_fixed=1`. The frame said "This swap is not available. This swap works inside the site that shows it." Quotes appear only with your own key, from a site you wrote in the console.

## Limits and controls

- A publishable key can make 600 quotes and 120 swaps every 10 minutes, and each user's IP address 30 quotes and 10 swaps.
- The addresses that send and receive are screened against sanctions lists, some regions are blocked, and each transaction is checked before the wallet sees it.

## More

- [A swap for your own token, on your website](https://cripay.app/developers/token-swap-widget)
- [How to add a button to buy your token on your website](https://cripay.app/guides/buy-button-for-your-token), with paste steps for WordPress, Webflow, Squarespace and Shopify
- [Swap widget guide](https://docs.cripay.app/docs/guides/swap-widget)
- [`../swap-widget`](../swap-widget), the general swap and bridge widget
