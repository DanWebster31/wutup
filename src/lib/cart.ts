// The shopping cart. It lives in Fourthwall (POST /v1/carts…); we only keep its id in an
// httpOnly cookie. Checkout happens on Fourthwall's hosted checkout (checkoutUrl).
//
// Without a storefront token, demo carts live in this server's memory (lost on restart).
import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { FourthwallError, currency, getProduct, storefrontRequest, usingDemoProducts } from "./fourthwall";
import { products as demoProducts } from "./fourthwall-mock";
import type { Money, Variant } from "./fourthwall-types";
import { EMPTY_CART, type CartLine, type CartView } from "./cart-types";

const COOKIE = "wutup_cart";
const MAX_PER_LINE = 99;

// The parts of Fourthwall's CartV1 we use.
type FwCartItem = {
  quantity: number;
  variant: Omit<Variant, "images"> & { images?: { url: string }[]; product: { id: string; name: string; slug: string } };
};
type FwCart = { id: string; items: FwCartItem[] };
type Items = { items: { variantId: string; quantity: number }[] };

// ---- Cookie -----------------------------------------------------------------------

function cartId() {
  return cookies().get(COOKIE)?.value ?? null;
}

function rememberCart(id: string) {
  cookies().set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

function forgetCart() {
  cookies().delete(COOKIE);
}

// ---- Demo carts (no token) -------------------------------------------------------------

const demoCarts = ((globalThis as unknown as { wutupDemoCarts?: Map<string, Map<string, number>> }).wutupDemoCarts ??= new Map());

function demoVariant(variantId: string) {
  for (const product of demoProducts) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

function demoCart(id: string): FwCart | null {
  const quantities = demoCarts.get(id);
  if (!quantities) return null;
  const items = [...quantities].flatMap(([variantId, quantity]) => {
    const found = demoVariant(variantId);
    if (!found) return [];
    const { product, variant } = found;
    return [{ quantity, variant: { ...variant, product: { id: product.id, name: product.name, slug: product.slug } } }];
  });
  return { id, items };
}

function demoChange(id: string | null, variantId: string, quantity: number | ((current: number) => number)): FwCart {
  const found = demoVariant(variantId);
  if (!found) throw new FourthwallError("Unknown variant", 400, "OFFER_VARIANT_NOT_FOUND_ERROR");
  const cart = (id && demoCarts.get(id)) || new Map<string, number>();
  const cartKey = (id && demoCarts.has(id) && id) || `demo_${crypto.randomUUID()}`;
  const next = typeof quantity === "function" ? quantity(cart.get(variantId) ?? 0) : quantity;
  const stock = found.variant.stock;
  if (next > 0 && stock.type === "LIMITED" && next > stock.inStock) throw new FourthwallError("Too many", 400, "CART_QUANTITY_TOO_HIGH");
  if (next > 0) cart.set(variantId, next);
  else cart.delete(variantId);
  demoCarts.set(cartKey, cart);
  return demoCart(cartKey)!;
}

// ---- Fourthwall carts ---------------------------------------------------------------

async function fetchCart(id: string): Promise<FwCart | null> {
  if (usingDemoProducts()) return demoCart(id);
  return storefrontRequest<FwCart>("GET", `/carts/${encodeURIComponent(id)}`);
}

/** Sends `items` to Fourthwall's add/change/remove endpoint, creating a cart first if there isn't one. */
async function send(action: "add" | "change" | "remove", items: Items["items"]): Promise<FwCart> {
  let id = cartId();
  if (id && !(await fetchCart(id))) id = null; // expired or already checked out
  if (!id) {
    if (action !== "add") return { id: "", items: [] };
    const created = await storefrontRequest<FwCart>("POST", `/carts`, { items } satisfies Items);
    if (!created) throw new FourthwallError("Couldn't create a cart", 500);
    rememberCart(created.id);
    return created;
  }
  const updated = await storefrontRequest<FwCart>("POST", `/carts/${encodeURIComponent(id)}/${action}`, { items } satisfies Items);
  if (!updated) throw new FourthwallError("Cart not found", 404, "CART_NOT_FOUND");
  return updated;
}

// ---- View ---------------------------------------------------------------------------

async function toView(cart: FwCart | null): Promise<CartView> {
  if (!cart?.items.length) return { ...EMPTY_CART, demo: usingDemoProducts() };
  const lines: CartLine[] = await Promise.all(
    cart.items.map(async ({ variant, quantity }) => {
      // Cart variants often have no photos of their own; use the product's first (cached fetch).
      const image = variant.images?.[0]?.url ?? (await getProduct(variant.product.slug).catch(() => null))?.images[0]?.url ?? null;
      const options = [variant.attributes.color?.name, variant.attributes.size?.name].filter(Boolean).join(" / ");
      return {
        variantId: variant.id,
        productSlug: variant.product.slug,
        productName: variant.product.name,
        options: options || (variant.name !== "One size" && variant.name !== variant.product.name ? variant.name : ""),
        image,
        unitPrice: variant.unitPrice,
        quantity,
        max: variant.stock.type === "LIMITED" ? variant.stock.inStock : null,
      };
    }),
  );
  const subtotal: Money = {
    value: Math.round(lines.reduce((sum, l) => sum + l.unitPrice.value * l.quantity, 0) * 100) / 100,
    currency: lines[0]!.unitPrice.currency,
  };
  return { lines, count: lines.reduce((n, l) => n + l.quantity, 0), subtotal, demo: usingDemoProducts() };
}

// ---- Public API (used by src/app/cart/actions.ts and /api/cart) ---------------------------

export async function getCart(): Promise<CartView> {
  const id = cartId();
  if (!id) return toView(null);
  const cart = await fetchCart(id);
  if (!cart) forgetCart(); // expired or checked out (only called from route handlers and actions, which can set cookies)
  return toView(cart);
}

export async function addToCart(variantId: string, quantity = 1): Promise<CartView> {
  if (usingDemoProducts()) {
    const cart = demoChange(cartId(), variantId, (n) => Math.min(n + quantity, MAX_PER_LINE));
    rememberCart(cart.id);
    return toView(cart);
  }
  return toView(await send("add", [{ variantId, quantity }]));
}

export async function setQuantity(variantId: string, quantity: number): Promise<CartView> {
  const n = Math.max(0, Math.min(Math.floor(quantity), MAX_PER_LINE));
  if (usingDemoProducts()) {
    const id = cartId();
    if (!id) return toView(null);
    return toView(demoChange(id, variantId, n));
  }
  if (n === 0) return removeFromCart(variantId);
  return toView(await send("change", [{ variantId, quantity: n }]));
}

export async function removeFromCart(variantId: string): Promise<CartView> {
  if (usingDemoProducts()) return setQuantity(variantId, 0);
  const id = cartId();
  const current = id ? await fetchCart(id) : null;
  const line = current?.items.find((i) => i.variant.id === variantId);
  if (!line) return toView(current);
  return toView(await send("remove", [{ variantId, quantity: line.quantity }]));
}

/**
 * Fourthwall's hosted checkout for the current cart, or null if there's nothing to buy or it isn't
 * set up. FOURTHWALL_CHECKOUT_DOMAIN may be given with or without https://.
 */
export async function checkoutUrl(): Promise<string | null> {
  const id = cartId();
  if (!id || usingDemoProducts()) return null;
  const domain = process.env.FOURTHWALL_CHECKOUT_DOMAIN?.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!domain) return null;
  const cart = await fetchCart(id);
  if (!cart?.items.length) return null;
  return `https://${domain}/checkout/?cartCurrency=${encodeURIComponent(currency())}&cartId=${encodeURIComponent(cart.id)}`;
}

/** Friendly words for Fourthwall's cart error codes. */
export function cartErrorMessage(err: unknown) {
  const code = err instanceof FourthwallError ? err.code : undefined;
  if (code === "CART_QUANTITY_TOO_HIGH") return "That's all we've got in that one.";
  if (code === "CART_OFFER_NOT_AVAILABLE" || code === "OFFER_VARIANT_NOT_FOUND_ERROR") return "Sorry, that one just sold out.";
  console.error("[cart]", err instanceof Error ? err.message : err);
  return "The bag didn't update. Try again in a moment.";
}
