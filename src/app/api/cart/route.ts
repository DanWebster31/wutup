import { NextResponse } from "next/server";
import { getCart } from "@/lib/cart";
import { EMPTY_CART } from "@/lib/cart-types";

// The current visitor's cart, for the header count and drawer. Pages are cached for everyone,
// so the cart is loaded by the browser after the page arrives.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getCart(), { headers: { "cache-control": "private, no-store" } });
  } catch (err) {
    console.error("[cart]", err instanceof Error ? err.message : err);
    return NextResponse.json(EMPTY_CART, { status: 502, headers: { "cache-control": "private, no-store" } });
  }
}
