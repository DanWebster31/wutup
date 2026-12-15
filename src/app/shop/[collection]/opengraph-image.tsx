import { getCollection, getCollectionProducts } from "@/lib/fourthwall";
import { brandCard, ogImageSrc, OG_SIZE, OG_TYPE } from "@/lib/og";

export const alt = "A WutUp? collection";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: { collection: string } }) {
  const [collection, products] = await Promise.all([
    getCollection(params.collection).catch(() => null),
    getCollectionProducts(params.collection).catch(() => []),
  ]);
  const picture = products.flatMap((p) => p.images).find((i) => i.url)?.url;
  return brandCard({
    title: collection?.name ?? "Shop",
    subtitle: products.length ? `${products.length} piece${products.length === 1 ? "" : "s"} · wutupco.com` : "wutupco.com",
    image: await ogImageSrc(picture),
    tint: "#fff",
  });
}
