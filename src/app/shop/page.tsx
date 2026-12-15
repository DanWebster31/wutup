import type { Metadata } from "next";
import { getAllProducts } from "@/lib/fourthwall";
import { shopCollections } from "@/lib/shop";
import { ProductGrid } from "@/components/ProductCard";
import { CollectionNav } from "@/components/CollectionNav";
import { DemoProductsNote } from "@/components/DemoProductsNote";

// Built once an hour (and whenever the Fourthwall webhook says products changed).
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Shop",
  description: "Every WutUp? tee, hoodie, hat, bag and sticker.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, collections] = await Promise.all([getAllProducts(), shopCollections()]);
  return (
    <div className="container-page py-10 sm:py-14">
      <DemoProductsNote />
      <h1 className="text-5xl sm:text-6xl">Shop</h1>
      <div className="mt-6">
        <CollectionNav collections={collections} active="all" />
      </div>
      <div className="mt-10">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
