// schema.org data for Google (rich results: price and stock under product links, the brand panel).
import type { Product } from "./fourthwall-types";
import { inStock } from "./fourthwall-types";
import { BRAND_NAME, CONTACT_EMAIL, SITE_URL } from "./site";
import { ICON_URL } from "./brand";
import { plainText } from "./text";

const ORG_ID = `${SITE_URL}/#organization`;

export function organizationLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORG_ID,
      name: BRAND_NAME,
      url: SITE_URL,
      email: CONTACT_EMAIL,
      logo: `${SITE_URL}${ICON_URL}`,
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: BRAND_NAME, url: SITE_URL, publisher: { "@id": ORG_ID } },
  ];
}

/** One Offer per variant (size/colour), with its own price and stock. Demo SVG pictures are left out. */
export function productLd(product: Product) {
  const url = `${SITE_URL}/products/${product.slug}`;
  const images = product.images.map((i) => i.url).filter((u) => !u.endsWith(".svg"));
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: plainText(product.description, 5000) || undefined,
      url,
      ...(images.length ? { image: images } : {}),
      brand: { "@type": "Brand", name: BRAND_NAME },
      offers: product.variants.map((v) => ({
        "@type": "Offer",
        url,
        sku: v.sku || undefined,
        name: v.name !== product.name ? v.name : undefined,
        price: v.unitPrice.value.toFixed(2),
        priceCurrency: v.unitPrice.currency,
        availability: product.state.type !== "SOLD_OUT" && inStock(v) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": ORG_ID },
      })),
    },
    breadcrumbsLd([
      ["Home", "/"],
      ["Shop", "/shop"],
      [product.name, `/products/${product.slug}`],
    ]),
  ];
}

export function breadcrumbsLd(trail: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
}
