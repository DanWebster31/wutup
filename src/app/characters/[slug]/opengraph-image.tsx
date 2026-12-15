import { db } from "@/lib/db";
import { brandCard, ogImageSrc, OG_SIZE, OG_TYPE } from "@/lib/og";

export const alt = "A WutUp? character";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: { slug: string } }) {
  const c = await db.character.findFirst({ where: { slug: params.slug, published: true } });
  return brandCard({
    title: c?.name ?? "Meet the crew",
    subtitle: "Part of the WutUp? crew",
    image: await ogImageSrc(c?.image),
  });
}
