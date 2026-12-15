import Image from "next/image";
import Link from "next/link";
import { formatMoney, isSoldOut, onSale, priceRange, type Product } from "@/lib/fourthwall-types";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [first, second] = product.images;
  const price = priceRange(product);
  const soldOut = isSoldOut(product);
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-paper">
        {first && (
          <Image
            src={first.url}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            unoptimized={first.url.endsWith(".svg")}
            className={`object-cover transition duration-300 ${second ? "group-hover:opacity-0" : "group-hover:scale-105"}`}
          />
        )}
        {/* Second photo on hover (desktop), like most streetwear shops. */}
        {second && (
          <Image
            src={second.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            unoptimized={second.url.endsWith(".svg")}
            className="object-cover opacity-0 transition duration-300 group-hover:opacity-100"
          />
        )}
        {(soldOut || onSale(product)) && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 font-display text-xs font-semibold ${
              soldOut ? "bg-ink text-white" : "bg-pop-300 text-ink"
            }`}
          >
            {soldOut ? "Sold out" : "Sale"}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <h3 className="min-w-0 font-display text-base font-semibold leading-snug group-hover:text-teal-700">{product.name}</h3>
        {price && (
          <p className="shrink-0 text-ink-soft">
            {price.varies && <span className="text-sm">From </span>}
            {formatMoney(price.from)}
          </p>
        )}
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) {
    return <p className="rounded-3xl bg-paper px-6 py-12 text-center text-ink-soft">Nothing here yet. New stuff drops soon.</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
