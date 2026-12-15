import { getProduct } from "@/lib/fourthwall";
import { formatMoney, priceRange } from "@/lib/fourthwall-types";
import { brandCard, ogImageSrc, OG_SIZE, OG_TYPE } from "@/lib/og";

// Product link previews: name, price and the first picture, on the brand card.
export const alt = "A WutUp? product";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug).catch(() => null);
  const price = product && priceRange(product);
  return brandCard({
    title: product?.name ?? "WutUp?",
    subtitle: price ? `${price.varies ? "From " : ""}${formatMoney(price.from)}` : undefined,
    image: await ogImageSrc(product?.images[0]?.url),
    tint: "#fff",
  });
}
