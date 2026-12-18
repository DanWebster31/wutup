import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/fourthwall";
import { getPage } from "@/lib/pages";

// Rebuilt hourly, and right away when Admin → Lookbook changes.
export const revalidate = 3600;

/** The first lookbook photo is the link preview (the brand card until there is one). */
export async function generateMetadata(): Promise<Metadata> {
  const [first, page] = await Promise.all([
    db.lookbookPhoto.findFirst({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    getPage("lookbook"),
  ]);
  const description = page.description || undefined;
  return {
    title: page.title,
    description,
    alternates: { canonical: "/lookbook" },
    ...(first && {
      openGraph: {
        title: `${page.title} · WutUp?`,
        description,
        images: [{ url: first.image, width: first.width ?? undefined, height: first.height ?? undefined, alt: first.caption || "WutUp? lookbook" }],
      },
    }),
  };
}

export default async function LookbookPage() {
  const [photos, page] = await Promise.all([
    db.lookbookPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    getPage("lookbook"),
  ]);
  // "Shop this look" only for products Fourthwall still has (there's no product-deleted webhook).
  const slugs = [...new Set(photos.map((p) => p.productSlug).filter((s): s is string => !!s))];
  const products = new Map(
    (await Promise.all(slugs.map((s) => getProduct(s).catch(() => null)))).filter((p) => !!p).map((p) => [p!.slug, p!.name]),
  );

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl">{page.title}</h1>
      {page.intro && <p className="mt-2 text-ink-soft">{page.intro}</p>}
      {photos.length ? (
        <ul className="mt-8 gap-4 [column-fill:_balance] columns-1 sm:columns-2 lg:columns-3 lg:gap-6">
          {photos.map((p, i) => {
            const product = p.productSlug ? products.get(p.productSlug) : undefined;
            return (
              <li key={p.id} className="mb-6 break-inside-avoid">
                <figure>
                  <Image
                    src={p.image}
                    alt={p.caption}
                    width={p.width ?? 1600}
                    height={p.height ?? 2000}
                    priority={i < 2}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="h-auto w-full bg-tile"
                  />
                  {(p.caption || product) && (
                    <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                      {p.caption && <span>{p.caption}</span>}
                      {product && (
                        <Link href={`/products/${p.productSlug}`} className="font-medium underline underline-offset-4 hover:text-teal-700">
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
        <p className="mt-8 bg-paper px-6 py-12 text-center text-ink-soft">Fresh photos coming soon. 📸</p>
      )}
    </div>
  );
}
