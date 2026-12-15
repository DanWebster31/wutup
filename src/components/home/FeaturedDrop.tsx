import { getCollection, getCollectionProducts } from "@/lib/fourthwall";
import { ProductGrid } from "../ProductCard";
import { SectionHeading } from "./SectionHeading";

const SHOW = 8;

/** Admin → Homepage → Featured drop: up to 8 products from the chosen Fourthwall collection. */
export async function FeaturedDrop({ slug, heading }: { slug: string | null; heading: string | null }) {
  if (!slug) return null;
  // A Fourthwall hiccup shouldn't take the homepage down: skip the section instead.
  const [collection, products] = await Promise.all([getCollection(slug), getCollectionProducts(slug)]).catch((err) => {
    console.error("[home] featured drop:", err instanceof Error ? err.message : err);
    return [null, []] as const;
  });
  if (!collection || !products.length) return null;
  return (
    <section className="container-page py-16" aria-labelledby="featured-drop">
      <div id="featured-drop">
        <SectionHeading title={heading || collection.name} href={`/shop/${collection.slug}`} linkText={products.length > SHOW ? `All ${products.length}` : "Shop it"} />
      </div>
      <ProductGrid products={products.slice(0, SHOW)} />
    </section>
  );
}
