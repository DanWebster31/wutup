"use client";

import { createContext, useCallback, useContext, useEffect, useState, useTransition } from "react";
import { addToCartAction, removeFromCartAction, setQuantityAction } from "@/app/cart/actions";
import { EMPTY_CART, type CartResult, type CartView } from "@/lib/cart-types";

type CartContext = {
  cart: CartView;
  loaded: boolean;
  pending: boolean;
  error: string | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Adds and opens the drawer. Resolves to an error message, or null when it worked. */
  add: (variantId: string, quantity?: number) => Promise<string | null>;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
};

const Ctx = createContext<CartContext | null>(null);

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart needs <CartProvider>");
  return ctx;
}

/** Holds the visitor's cart in the browser. Loaded from /api/cart after the (cached) page arrives. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartView>(EMPTY_CART);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      setCart((await res.json()) as CartView);
    } catch {
      // Offline or the API is down: keep what we have.
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
    // Coming back from Fourthwall's checkout (Back button / another tab): the cart may have changed.
    const onShow = (e: PageTransitionEvent) => e.persisted && load();
    const onFocus = () => document.visibilityState === "visible" && load();
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [load]);

  const apply = (res: CartResult) => {
    if (res.cart) setCart(res.cart);
    setError(res.error ?? null);
    return res.error ?? null;
  };

  const add = useCallback(async (variantId: string, quantity = 1) => {
    const err = apply(await addToCartAction(variantId, quantity));
    if (!err) setOpen(true);
    return err;
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    startTransition(async () => void apply(await setQuantityAction(variantId, quantity)));
  }, []);

  const remove = useCallback((variantId: string) => {
    startTransition(async () => void apply(await removeFromCartAction(variantId)));
  }, []);

  return (
    <Ctx.Provider value={{ cart, loaded, pending, error, open, setOpen, add, setQuantity, remove }}>{children}</Ctx.Provider>
  );
}
