"use client";

import { useCallback, useRef } from "react";
import { useModal } from "../useModal";
import { useCart } from "./CartProvider";
import { CartLines } from "./CartLines";

/** Slides in from the right. Escape, the ✕ or the backdrop closes it; focus stays inside while open. */
export function CartDrawer() {
  const { open, setOpen, cart } = useCart();
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);
  useModal(open, close, panel, "[data-cart-button]");

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/40" onClick={close} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 id="cart-title" className="text-2xl">
            Your bag{cart.count ? ` (${cart.count})` : ""}
          </h2>
          <button
            type="button"
            data-autofocus
            onClick={close}
            aria-label="Close bag"
            className="grid h-11 w-11 place-items-center rounded-full text-2xl hover:bg-paper"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <CartLines onNavigate={close} />
        </div>
      </div>
    </div>
  );
}
