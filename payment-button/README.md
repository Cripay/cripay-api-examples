# Crypto payment button in plain HTML

This example adds a Cripay buy button to any web page with one script tag and one HTML button. A click opens the product's Cripay page in a window over your page, where the buyer picks a quantity and pays in crypto; an optional cart lets buyers add several products and pay for all of them in one payment.

```html
<script src="https://cripay.app/embed.js" defer></script>
<button type="button" class="cripay-button" data-cripay-product="prod_YOUR_PRODUCT_ID">Buy now</button>
```

Replace `prod_YOUR_PRODUCT_ID` with your product's id ([how to get one](#get-a-product-id)). Cripay has no public demo product, so this example uses placeholders: with them the button works and opens its window, and the window says the payment page is not available. [`index.html`](index.html) is a page with the buy button and the cart, with a comment on each part.

## Try it now with a real test link

These two lines work as they are. The id belongs to a Cripay demo payment link in test mode, so no real money moves. Save them in an HTML file, open it and click the button.

```html
<script src="https://cripay.app/embed.js" defer></script>
<button type="button" class="cripay-button" data-cripay-link="plink_3wEyWHd1orQNGedz97jl">Pay with crypto</button>
```

`data-cripay-link` takes a payment link (one price, or an amount the payer types, which makes it a donate button). `data-cripay-product` takes a product with stock, as in the rest of this folder. Live page with the same button: [cripay.app/developers/crypto-payment-button](https://cripay.app/developers/crypto-payment-button).

## No code: copy it from the console

In the Cripay console, open **Your website**, choose a pay button, a cart or the swap, pick your payment link or product, set the text, the color and the size, and copy the code. It needs no API key. Then paste it where your site builder takes HTML, as below.

Measured on 26 December 2026: `embed.js` is 15,249 bytes, about 5.7 KB compressed, one request, loaded with `defer`.

## What it costs

- **0.5% of each payment**, paid by the merchant from a prepaid fee balance. **No monthly fee**, no fixed fee and no minimum.
- Accounts start with US$10 of fee credit, the fee on the first US$2,000 of sales.
- Cripay adds no fee or surcharge for the buyer; the checkout may ask for a few cents more to tell open payments of the same price apart.

## Where the money goes

Payments go straight to your own payout wallet on the networks where you set one, and Cripay never touches that money. On other networks they go to your Cripay Wallet, which is custodial: a wallet Cripay keeps for your business. If your fee credit runs out, buyers still pay, and those payments go to your Cripay Wallet too.

## Cart (optional)

Name your store on the script tag and mark the buttons:

```html
<script src="https://cripay.app/embed.js" data-store="your-store-name" defer></script>
<button data-cripay-add="prod_YOUR_PRODUCT_ID">Add to cart</button>
<button data-cripay-add="prod_YOUR_PRODUCT_ID" data-cripay-quantity="2">Add two</button>
```

- `data-store` is your store page name, set in the console (Settings → Store page).
- A cart button appears in the corner once something is in the cart. Or put `data-cripay-cart` on your own element, and `data-cripay-cart-count` where the count should show.
- The cart opens your store's cart in a window, and the buyer pays for every product in one payment. A confirmed payment empties it.
- The cart lives in the buyer's browser (product ids and quantities only). At checkout Cripay prices every line again from your products, so nothing on the page can change a price.
- Add `data-mode="test"` on the script tag to try the cart with your test products.

Load `embed.js` once per page. If the page has both buy buttons and a cart, one script tag with `data-store` serves both, as in [`index.html`](index.html).

## How a sale works

- A product is a name, a USD price, an optional image and an optional stock.
- Cripay creates the payment from the product: price × quantity. Nothing the buyer sends can change the amount.
- An open payment reserves its units, so a product with stock is not oversold when several buyers check out at the same moment.
- Payments ask for USDT and USDC by default.
- Every product payment lists its products in `line_items`, in the API and in every `payment.*` webhook. Ship the order when `payment.confirmed` arrives; to verify webhooks, see [`../webhooks`](../webhooks).

## Get a product id

1. Sign up at [cripay.app](https://cripay.app/app) with an email or a wallet. There is no KYC.
2. In the console, open **Products** and create a product: a name, a USD price, and optionally an image and a stock.
3. Open the product and use **Add to your website** to copy the button with its id (`prod_…`) filled in.

You can also create products with the API: `POST /v1/products` ([products guide](https://docs.cripay.app/docs/guides/products)).

## Paste it into WordPress

1. Open the page or post in the WordPress block editor.
2. Add a **Custom HTML** block (the `+` button, then search for "Custom HTML").
3. Paste the two lines above with your product id, then preview and publish.

## Paste it into Shopify

1. In your admin, go to **Online Store → Pages** and open a page, or click **Add page**.
2. In the Content box, click **Show HTML** (the code icon) and paste the code.
3. Click **Save** and open the page on your store; the editor's preview does not show it.

A button on a page takes a payment of its own: it does not create a Shopify order. For orders paid through Shopify's checkout, see [cripay.app/integrations/shopify](https://cripay.app/integrations/shopify).

## Paste it into Wix

Wix puts pasted code in a box, where a pop-up window does not fit, so use the payment inside the page: [`wix.html`](wix.html).

1. Click **+ Add → Elements → Embed** and drag **Embed code** onto the page (classic editor: **Add Elements → Embed Code → Embed HTML**).
2. Open its **Settings**, paste the code and click **Apply**.
3. Stretch the box until the whole payment fits, and publish.

It ran on a free Wix site in Cripay's own test. The cart and the swap do not work inside Wix's box. Steps: [cripay.app/integrations/wix](https://cripay.app/integrations/wix).

## Next.js

The same button in a component loads its script with `next/script` and writes `class` as `className`: [`nextjs/pay-link-button.tsx`](nextjs/pay-link-button.tsx). More: [cripay.app/integrations/nextjs](https://cripay.app/integrations/nextjs).

## Paste it into any HTML site

Paste the `<script>` tag once per page, in `<head>` or before `</body>`, and the `<button>` wherever it should appear. The button takes your page's own styles if you remove `class="cripay-button"`.

## Try this folder locally

```bash
cd payment-button
python3 -m http.server 8000
# then open http://localhost:8000
```

What we saw on 26 December 2026, serving `index.html` locally with the placeholders: `embed.js` styled the "Buy now" button, and a click opened a window over the page with Cripay's checkout for `prod_YOUR_PRODUCT_ID`, which said the payment page is not available. "Add to cart" and "Add two" showed a "Cart 3" button in the corner, which opened the cart of `your-store-name` in the same window, also not available. With your own product id and store name, the same windows show your product and your cart.

## More

- [Buy button](https://docs.cripay.app/docs/guides/products#buy-button)
- [Cart](https://docs.cripay.app/docs/guides/products#cart) and [store page](https://docs.cripay.app/docs/guides/products#store-page)
- [Embedded checkout](https://docs.cripay.app/docs/guides/embed), for more options
- [Crypto payment button guide](https://cripay.app/developers/crypto-payment-button), in nine languages
- [Pricing](https://cripay.app/pricing)
