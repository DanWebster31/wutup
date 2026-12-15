import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ALL, getCollection, getCollectionProducts, listCollections } from "@/lib/fourthwall";
import { shopCollections } from "@/lib/shop";
import { plainText } from "@/lib/text";
import { ProductGrid } from "@/components/ProductCard";
import { CollectionNav } from "@/components/CollectionNav";
import { DemoProductsNote } from "@/components/DemoProductsNote";

export const revalidate = 3600;

type Props = { params: { collection: string } };

/** Build every collection page ahead of time; new ones are built on first visit. */
export async function generateStaticParams() {
  return (await listCollections()).filter((c) => c.slug !== ALL).map((c) => ({ collection: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection(params.collection);
  if (!collection) return {};
  return {
    title: collection.name,
    description: plainText(collection.description) || `Shop the ${collection.name} collection from WutUp?.`,
    alternates: { canonical: `/shop/${collection.slug}` },
  };
}

export default async function CollectionPage({ params }: Props) {
  if (params.collection === ALL) redirect("/shop");
  const [collection, products, collections] = await Promise.all([
    getCollection(params.collection),
    getCollectionProducts(params.collection),
    shopCollections(),
  ]);
  if (!collection) notFound();
  const description = plainText(collection.description, 400);

  return (
    <div className="container-page py-10 sm:py-14">
      <DemoProductsNote />
      <h1 className="text-5xl sm:text-6xl">{collection.name}</h1>
      {description && <p className="mt-3 max-w-2xl text-lg text-ink-soft">{description}</p>}
      <div className="mt-6">
        <CollectionNav collections={collections} active={collection.slug} />
      </div>
      <div className="mt-10">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
