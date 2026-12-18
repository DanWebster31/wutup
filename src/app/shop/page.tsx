import { getAllProducts } from "@/lib/fourthwall";
import { shopCollections } from "@/lib/shop";
import { ProductGrid } from "@/components/ProductCard";
import { CollectionNav } from "@/components/CollectionNav";
import { DemoProductsNote } from "@/components/DemoProductsNote";
import { pageMetadata } from "@/components/InfoPage";
import { getPage } from "@/lib/pages";

// Built once an hour (and whenever the Fourthwall webhook says products changed).
export const revalidate = 3600;

// Title and intro: Admin → Pages.
export const generateMetadata = () => pageMetadata("shop");

export default async function ShopPage() {
  const [products, collections, page] = await Promise.all([getAllProducts(), shopCollections(), getPage("shop")]);
  return (
    <div className="container-page py-10 sm:py-14">
      <DemoProductsNote />
      <h1 className="text-5xl sm:text-6xl">{page.title}</h1>
      {page.intro && <p className="mt-3 text-lg text-ink-soft">{page.intro}</p>}
      <div className="mt-6">
        <CollectionNav collections={collections} active="all" />
      </div>
      <div className="mt-10">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
