import Image from "next/image";
import Link from "next/link";
import { formatMoney, isSoldOut, onSale, priceRange, productColors, type Product } from "@/lib/fourthwall-types";

const DOTS = 4;

/** Like the Fourthwall shop's tiles: square photo on light gray, name and price centred, colour dots. */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [first, second] = product.images;
  const price = priceRange(product);
  const soldOut = isSoldOut(product);
  const colors = productColors(product);
  return (
    <Link href={`/products/${product.slug}`} className="group block text-center">
      <div className="relative aspect-square overflow-hidden bg-tile">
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
          <span className={`absolute left-3 top-3 px-2.5 py-1 text-xs font-semibold ${soldOut ? "bg-ink text-white" : "bg-pop-300 text-ink"}`}>
            {soldOut ? "Sold out" : "Sale"}
          </span>
        )}
      </div>
      <h3 className="mt-3 font-sans text-base font-normal leading-snug tracking-normal group-hover:underline group-hover:underline-offset-4">
        {product.name}
      </h3>
      {price && (
        <p className="mt-0.5">
          {price.varies && <span className="text-sm">From </span>}
          {formatMoney(price.from)}
        </p>
      )}
      {colors.length > 1 && (
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-ink-soft">
          <span className="sr-only">Colours: {colors.map((c) => c.name).join(", ")}</span>
          {colors.slice(0, DOTS).map((c) => (
            <span key={c.name} aria-hidden className="h-3.5 w-3.5 rounded-full ring-1 ring-inset ring-ink/20" style={{ background: c.swatch }} />
          ))}
          {colors.length > DOTS && <span aria-hidden>+{colors.length - DOTS}</span>}
        </p>
      )}
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) {
    return <p className="bg-paper px-6 py-12 text-center text-ink-soft">Nothing here yet. New stuff drops soon.</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
