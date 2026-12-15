import { usingDemoProducts } from "@/lib/fourthwall";

/** Shown on shop pages while there's no Fourthwall token, so nobody mistakes demo products for real ones. */
export function DemoProductsNote() {
  if (!usingDemoProducts()) return null;
  return (
    <p className="mb-6 rounded-2xl bg-pop-300/40 px-4 py-2 text-sm text-ink">
      <strong>Demo products.</strong> Set <code>FOURTHWALL_STOREFRONT_TOKEN</code> to show the real shop.
    </p>
  );
}
