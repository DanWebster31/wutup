import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/fourthwall";
import { SpeechBubble } from "@/components/SpeechBubble";

// Rebuilt hourly, and right away when Admin → Lookbook changes.
export const revalidate = 3600;

const DESCRIPTION = "WutUp? out in the wild: tees, hoodies and stickers on people who say hi first.";

/** The first lookbook photo is the link preview (the brand card until there is one). */
export async function generateMetadata(): Promise<Metadata> {
  const first = await db.lookbookPhoto.findFirst({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return {
    title: "Lookbook",
    description: DESCRIPTION,
    alternates: { canonical: "/lookbook" },
    ...(first && {
      openGraph: {
        title: "Lookbook · WutUp?",
        description: DESCRIPTION,
        images: [{ url: first.image, width: first.width ?? undefined, height: first.height ?? undefined, alt: first.caption || "WutUp? lookbook" }],
      },
    }),
  };
}

export default async function LookbookPage() {
  const photos = await db.lookbookPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  // "Shop this look" only for products Fourthwall still has (there's no product-deleted webhook).
  const slugs = [...new Set(photos.map((p) => p.productSlug).filter((s): s is string => !!s))];
  const products = new Map(
    (await Promise.all(slugs.map((s) => getProduct(s).catch(() => null)))).filter((p) => !!p).map((p) => [p!.slug, p!.name]),
  );

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-2xl">
        <SpeechBubble className="mb-6 text-xl" />
        <h1 className="text-5xl sm:text-7xl">Lookbook</h1>
        <p className="mt-4 text-lg text-ink-soft">WutUp? out in the wild.</p>
      </div>
      {photos.length ? (
        <ul className="mt-12 gap-4 [column-fill:_balance] columns-1 sm:columns-2 lg:columns-3">
          {photos.map((p, i) => {
            const product = p.productSlug ? products.get(p.productSlug) : undefined;
            return (
              <li key={p.id} className="mb-4 break-inside-avoid">
                <figure>
                  <Image
                    src={p.image}
                    alt={p.caption}
                    width={p.width ?? 1600}
                    height={p.height ?? 2000}
                    priority={i < 2}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="h-auto w-full rounded-3xl bg-paper"
                  />
                  {(p.caption || product) && (
                    <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1">
                      {p.caption && <span>{p.caption}</span>}
                      {product && (
                        <Link href={`/products/${p.productSlug}`} className="font-display text-sm font-semibold text-teal-700 underline-offset-4 hover:underline">
                          Shop the {product} <span aria-hidden>→</span>
                        </Link>
                      )}
                    </figcaption>
                  )}
                </figure>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-12 rounded-3xl bg-paper px-6 py-12 text-center text-ink-soft">Fresh photos coming soon. 📸</p>
      )}
    </div>
  );
}
