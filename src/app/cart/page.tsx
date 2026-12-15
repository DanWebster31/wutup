import type { Metadata } from "next";
import { CartLines } from "@/components/cart/CartLines";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function CartPage({ searchParams }: { searchParams: { checkout?: string } }) {
  return (
    <div className="container-page max-w-2xl py-10 sm:py-14">
      <h1 className="text-5xl">Your bag</h1>
      {searchParams.checkout === "unavailable" && (
        <p role="alert" className="mt-6 rounded-2xl bg-pop-300/40 px-4 py-3">
          Checkout isn&apos;t available right now. Your bag is saved — try again in a minute, or email us.
        </p>
      )}
      <div className="mt-6">
        <CartLines />
      </div>
    </div>
  );
}
