// A Cripay pay button in a Next.js component, with no API key and no npm package.
// Replace plink_YOUR_LINK_ID with your payment link's id (console → Your website copies it filled in).
// Source: https://cripay.app/integrations/nextjs
import Script from "next/script";

export function PayLinkButton() {
  return (
    <>
      <Script src="https://cripay.app/embed.js" />
      <button type="button" className="cripay-button" data-cripay-link="plink_YOUR_LINK_ID">
        Pay with crypto
      </button>
    </>
  );
}
