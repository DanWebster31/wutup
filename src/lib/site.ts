/**
 * The site's public address. NEXTAUTH_URL wins (set it to https://wutupco.com once the
 * domain is connected); on Vercel it falls back to the project's production URL.
 */
export const SITE_URL = (
  process.env.NEXTAUTH_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/** Always with the question mark. */
export const BRAND_NAME = "WutUp?";
export const TAGLINE = "Cheeky streetwear & stickers.";
export const CONTACT_EMAIL = "hello@wutupco.com";

/**
 * Where buyers get help with an order: Fourthwall handles order support, through the contact page
 * of the Fourthwall shop (same domain as checkout). Null until FOURTHWALL_CHECKOUT_DOMAIN is set.
 * Server-side only (reads a non-public env var).
 */
export function orderHelpUrl() {
  const domain = process.env.FOURTHWALL_CHECKOUT_DOMAIN?.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return domain ? `https://${domain}/contact` : null;
}
