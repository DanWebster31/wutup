import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/fourthwall";
import { publishedCharacters } from "@/lib/characters";
import { shopCollections } from "@/lib/shop";
import { SITE_URL } from "@/lib/site";

// Rebuilt hourly (and when characters change: their admin actions revalidate /sitemap.xml).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${SITE_URL}${path}`;
  // A Fourthwall hiccup shouldn't empty the sitemap of everything else.
  const [products, collections, characters] = await Promise.all([
    getAllProducts().catch(() => []),
    shopCollections().catch(() => []),
    publishedCharacters(),
  ]);
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/shop"), changeFrequency: "weekly", priority: 0.9 },
    ...collections.map((c) => ({ url: url(`/shop/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: url(`/products/${p.slug}`), lastModified: new Date(p.updatedAt), changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: url("/characters"), changeFrequency: "monthly", priority: 0.7 },
    ...characters.map((c) => ({ url: url(`/characters/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: url("/lookbook"), changeFrequency: "weekly", priority: 0.6 },
    ...["/about", "/contact", "/shipping-returns", "/privacy"].map((p) => ({ url: url(p), changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
