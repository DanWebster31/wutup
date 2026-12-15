// What the browser sees of a cart (client-safe). The Fourthwall cart id stays in an httpOnly cookie.
import type { Money } from "./fourthwall-types";

export type CartLine = {
  variantId: string;
  productSlug: string;
  productName: string;
  /** e.g. "Black / L" — empty for one-size products. */
  options: string;
  image: string | null;
  unitPrice: Money;
  quantity: number;
  /** Most that can be added (limited stock), or null for unlimited. */
  max: number | null;
};

export type CartView = { lines: CartLine[]; count: number; subtotal: Money | null; demo: boolean };

export type CartResult = { cart?: CartView; error?: string };

export const EMPTY_CART: CartView = { lines: [], count: 0, subtotal: null, demo: false };
