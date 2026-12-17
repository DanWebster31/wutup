// Shapes returned by Fourthwall's Storefront API (https://docs.fourthwall.com/api-reference/storefront),
// trimmed to the fields the site uses. Safe to import from client components (types and pure helpers only).

export type Money = { value: number; currency: string };

export type FwImage = { id: string; url: string; width: number; height: number; transformedUrl?: string };

export type Stock = { type: "UNLIMITED" } | { type: "LIMITED"; inStock: number };

export type Variant = {
  id: string;
  name: string;
  sku: string;
  unitPrice: Money;
  compareAtPrice?: Money | null;
  attributes: {
    description: string;
    color?: { name: string; swatch: string } | null;
    size?: { name: string } | null;
  };
  stock: Stock;
  images: FwImage[];
};

export type AdditionalInfo = {
  type: "MORE_DETAILS" | "SIZE_AND_FIT" | "GUARANTEE_AND_RETURNS";
  title: string;
  bodyHtml: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string; // HTML
  type: "PRODUCT";
  state: { type: "AVAILABLE" | "SOLD_OUT" };
  access: { type: "PUBLIC" | "HIDDEN" | "PRIVATE" | "ARCHIVED" };
  images: FwImage[];
  variants: Variant[];
  additionalInformation?: AdditionalInfo[];
  sizeGuide?: { previewUrl?: string; fileUrl?: string; description?: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type Collection = { id: string; name: string; slug: string; description: string };

export type Paged<T> = { results: T[]; paging?: { hasNextPage: boolean } };

// ---- Pure helpers ---------------------------------------------------------------

export function formatMoney({ value, currency }: Money) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    // $28 rather than $28.00; keep cents when there are any.
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

export function inStock(variant: Variant) {
  return variant.stock.type === "UNLIMITED" || variant.stock.inStock > 0;
}

export function isSoldOut(product: Product) {
  return product.state.type === "SOLD_OUT" || !product.variants.some(inStock);
}

/** The cheapest variant's price, and whether others cost more ("From $28"). */
export function priceRange(product: Product): { from: Money; varies: boolean } | null {
  const prices = product.variants.map((v) => v.unitPrice);
  if (!prices.length) return null;
  const from = prices.reduce((a, b) => (b.value < a.value ? b : a));
  return { from, varies: prices.some((p) => p.value !== from.value) };
}

/** Variant prices marked down from a higher compare-at price. */
export function onSale(product: Product) {
  return product.variants.some((v) => v.compareAtPrice && v.compareAtPrice.value > v.unitPrice.value);
}

/** The product's colours, once each, in the order Fourthwall lists the variants (for the dots on product tiles). */
export function productColors(product: Product) {
  const seen = new Map<string, { name: string; swatch: string }>();
  for (const v of product.variants) {
    const c = v.attributes.color;
    if (c && !seen.has(c.name)) seen.set(c.name, c);
  }
  return [...seen.values()];
}

/** The colour a product page starts on: the first in-stock variant's. */
export function initialColor(product: Product) {
  return (product.variants.find(inStock) ?? product.variants[0])?.attributes.color?.name;
}

/** Each colour's own photos (from its first variant that has any), for the gallery to switch to. */
export function photosByColor(product: Product): Record<string, FwImage[]> {
  const out: Record<string, FwImage[]> = {};
  for (const v of product.variants) {
    const c = v.attributes.color?.name;
    if (c && !out[c] && v.images.length) out[c] = v.images;
  }
  return out;
}
