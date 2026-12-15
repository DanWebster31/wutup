"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { CartLines } from "./CartLines";

/** Slides in from the right. Escape, the ✕ or the backdrop closes it; focus stays inside while open. */
export function CartDrawer() {
  const { open, setOpen, cart } = useCart();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const pathname = usePathname();

  // Close when the page changes.
  useEffect(() => setOpen(false), [pathname, setOpen]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const scrollY = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !panel.current) return;
      const focusable = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = scrollY;
      document.removeEventListener("keydown", onKey);
      // Back to whatever opened it, or the bag button if that's gone or can't take focus.
      const back = opener.current as HTMLElement | null;
      if (back?.isConnected && back !== document.body && !back.hasAttribute("disabled")) back.focus();
      else document.querySelector<HTMLElement>("[data-cart-button]")?.focus();
    };
  }, [open, setOpen]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-hidden />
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
            onClick={() => setOpen(false)}
            aria-label="Close bag"
            className="grid h-11 w-11 place-items-center rounded-full text-2xl hover:bg-paper"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <CartLines onNavigate={() => setOpen(false)} />
        </div>
      </div>
    </div>
  );
}
