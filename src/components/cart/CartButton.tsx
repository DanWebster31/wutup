"use client";

import { BagIcon } from "./BagIcon";
import { useCart } from "./CartProvider";

export function CartButton() {
  const { cart, setOpen } = useCart();
  return (
    <button
      type="button"
      data-cart-button
      onClick={() => setOpen(true)}
      aria-label={`Bag, ${cart.count} ${cart.count === 1 ? "item" : "items"}`}
      className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-paper"
    >
      <BagIcon />
      {cart.count > 0 && (
        <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-teal-700 px-1 font-display text-xs font-semibold text-white">
          {cart.count > 99 ? "99+" : cart.count}
        </span>
      )}
    </button>
  );
}
