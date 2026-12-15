"use client";

import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/fourthwall-types";
import { checkoutAction } from "@/app/cart/actions";
import { useCart } from "./CartProvider";

/** The cart's items, quantities, subtotal and Checkout button — used by the drawer and /cart. */
export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { cart, loaded, pending, error, setQuantity, remove } = useCart();
  // While a change saves, buttons stay focusable (keyboard users keep their place) but ignore clicks.

  if (!loaded) return <p className="py-10 text-center text-ink-soft">Loading your bag…</p>;
  if (!cart.lines.length) {
    return (
      <div className="py-10 text-center">
        <p className="font-display text-2xl font-bold">Your bag is empty.</p>
        <p className="mt-1 text-ink-soft">WutUp? with that?</p>
        <Link href="/shop" onClick={onNavigate} className="btn-primary mt-6">
          Shop now
        </Link>
      </div>
    );
  }

  return (
    <div className={pending ? "opacity-70 transition" : "transition"}>
      <ul className="divide-y divide-ink/10">
        {cart.lines.map((line) => (
          <li key={line.variantId} className="flex gap-4 py-4">
            <Link href={`/products/${line.productSlug}`} onClick={onNavigate} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-paper">
              {line.image && (
                <Image src={line.image} alt="" fill sizes="96px" unoptimized={line.image.endsWith(".svg")} className="object-cover" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/products/${line.productSlug}`} onClick={onNavigate} className="font-display font-semibold hover:text-teal-700">
                    {line.productName}
                  </Link>
                  {line.options && <p className="text-sm text-ink-soft">{line.options}</p>}
                </div>
                <p className="shrink-0">{formatMoney({ ...line.unitPrice, value: line.unitPrice.value * line.quantity })}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex items-center rounded-full border-2 border-ink/15" role="group" aria-label={`Quantity of ${line.productName}`}>
                  <button
                    type="button"
                    aria-disabled={pending}
                    onClick={() => !pending && setQuantity(line.variantId, line.quantity - 1)}
                    aria-label="One less"
                    className="grid h-9 w-9 place-items-center rounded-full text-lg hover:bg-paper"
                  >
                    −
                  </button>
                  <span className="w-7 text-center font-semibold" aria-live="polite">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={line.max !== null && line.quantity >= line.max}
                    aria-disabled={pending}
                    onClick={() => !pending && setQuantity(line.variantId, line.quantity + 1)}
                    aria-label="One more"
                    className="grid h-9 w-9 place-items-center rounded-full text-lg hover:bg-paper disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  aria-disabled={pending}
                  onClick={() => !pending && remove(line.variantId)}
                  className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-2 rounded-2xl bg-pop-300/40 px-4 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="mt-4 border-t border-ink/10 pt-4">
        {cart.subtotal && (
          <p className="flex justify-between text-lg font-semibold">
            <span>Subtotal</span>
            <span>{formatMoney(cart.subtotal)}</span>
          </p>
        )}
        <p className="mt-1 text-sm text-ink-soft">Shipping and tax are added at checkout.</p>
        {cart.demo ? (
          <p className="mt-4 rounded-2xl bg-pop-300/40 px-4 py-3 text-sm">
            <strong>Demo bag.</strong> Checkout goes to Fourthwall once <code>FOURTHWALL_STOREFRONT_TOKEN</code> is set.
          </p>
        ) : (
          <form action={checkoutAction} className="mt-4">
            <button disabled={pending} className="btn-dark w-full py-4 text-lg">
              Checkout
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
