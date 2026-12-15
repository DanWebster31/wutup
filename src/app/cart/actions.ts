"use server";

import { redirect } from "next/navigation";
import { addToCart, cartErrorMessage, checkoutUrl, removeFromCart, setQuantity } from "@/lib/cart";
import type { CartResult } from "@/lib/cart-types";

// Cart server actions. They return the updated cart for the drawer; pages stay cached (ISR)
// because nothing about the cart is rendered on the server.

const validId = (id: unknown): id is string => typeof id === "string" && /^[\w-]{1,100}$/.test(id);

export async function addToCartAction(variantId: string, quantity = 1): Promise<CartResult> {
  if (!validId(variantId)) return { error: "Pick a size first." };
  try {
    return { cart: await addToCart(variantId, Math.max(1, Math.min(10, Math.floor(quantity) || 1))) };
  } catch (err) {
    return { error: cartErrorMessage(err) };
  }
}

export async function setQuantityAction(variantId: string, quantity: number): Promise<CartResult> {
  if (!validId(variantId) || !Number.isFinite(quantity)) return { error: "Something went wrong." };
  try {
    return { cart: await setQuantity(variantId, quantity) };
  } catch (err) {
    return { error: cartErrorMessage(err) };
  }
}

export async function removeFromCartAction(variantId: string): Promise<CartResult> {
  if (!validId(variantId)) return { error: "Something went wrong." };
  try {
    return { cart: await removeFromCart(variantId) };
  } catch (err) {
    return { error: cartErrorMessage(err) };
  }
}

/** Sends the shopper to Fourthwall's hosted checkout (payment, shipping, tax). */
export async function checkoutAction() {
  const url = await checkoutUrl().catch((err) => {
    console.error("[checkout]", err instanceof Error ? err.message : err);
    return null;
  });
  // No checkout in demo mode, an empty/expired cart, or FOURTHWALL_CHECKOUT_DOMAIN not set.
  redirect(url ?? "/cart?checkout=unavailable");
}
