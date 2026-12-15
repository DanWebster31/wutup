// Cache tags on Fourthwall fetches (src/lib/fourthwall.ts), refreshed by the webhook (src/lib/webhook.ts).
export const TAGS = {
  products: "fw:products",
  collections: "fw:collections",
  product: (slug: string) => `fw:product:${slug}`,
  collection: (slug: string) => `fw:collection:${slug}`,
};
