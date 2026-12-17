import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProducts, getProduct } from "@/lib/fourthwall";
import { plainText } from "@/lib/text";
import { ProductGallery } from "@/components/ProductGallery";
import { VariantPicker } from "@/components/VariantPicker";
import { ProductColorProvider } from "@/components/ProductColor";
import { initialColor, photosByColor } from "@/lib/fourthwall-types";
import { DemoProductsNote } from "@/components/DemoProductsNote";
import { JsonLd } from "@/components/JsonLd";
import { productLd } from "@/lib/structured-data";

export const revalidate = 3600;

type Props = { params: { slug: string } };

/** Build every product page ahead of time; new products are built on first visit. */
export async function generateStaticParams() {
  return (await getAllProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return {};
  const description = plainText(product.description) || `${product.name} from WutUp?.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    // The preview image is opengraph-image.tsx next to this page (name, price and photo).
    openGraph: { title: `${product.name} · WutUp?`, description, type: "website" },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct(params.slug);
  if (!product) notFound();
  const details = (product.additionalInformation ?? []).filter((d) => d.bodyHtml.trim());
  const sizeGuide = product.sizeGuide?.fileUrl || product.sizeGuide?.previewUrl;

  return (
    <div className="container-page py-6 sm:py-10">
      <JsonLd data={productLd(product)} />
      <DemoProductsNote />
      <ProductColorProvider initial={initialColor(product)}>
        <div className="grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-12">
          <ProductGallery images={product.images} byColor={photosByColor(product)} name={product.name} />

          <div className="md:sticky md:top-24 md:self-start">
            <h1 className="text-4xl sm:text-5xl">{product.name}</h1>
            <div className="mt-4">
              <VariantPicker product={product} />
            </div>

            {sizeGuide && (
              <p className="mt-4 text-sm">
                <a href={sizeGuide} target="_blank" rel="noopener" className="font-semibold underline underline-offset-4 hover:text-teal-700">
                  Size guide
                </a>
              </p>
            )}

            {/* Descriptions are written by WutUp? in Fourthwall's dashboard (HTML). */}
            {product.description && (
              <div className="rich mt-8 text-ink-soft" dangerouslySetInnerHTML={{ __html: product.description }} />
            )}

            {details.length > 0 && (
              <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
                {details.map((d) => (
                  <details key={d.type} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between font-display font-semibold">
                      {d.title}
                      <span aria-hidden className="text-xl transition group-open:rotate-45">+</span>
                    </summary>
                    <div className="rich mt-3 text-ink-soft" dangerouslySetInnerHTML={{ __html: d.bodyHtml }} />
                  </details>
                ))}
              </div>
            )}
          </div>
        </div>
      </ProductColorProvider>
    </div>
  );
}
