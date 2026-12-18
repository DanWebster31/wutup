import { InfoPage, pageMetadata } from "@/components/InfoPage";

// Words: Admin → Pages (defaults in src/lib/pages.ts). Rebuilt hourly and whenever it's saved.
export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("shipping-returns");

export default function ShippingReturnsPage() {
  return <InfoPage slug="shipping-returns" />;
}
