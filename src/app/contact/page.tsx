import { CONTACT_EMAIL, orderHelpUrl } from "@/lib/site";
import { InfoPage, pageMetadata } from "@/components/InfoPage";

// Words: Admin → Pages (defaults in src/lib/pages.ts). The two cards stay here. Rebuilt hourly and on save.
export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("contact");

export default function ContactPage() {
  const orderHelp = orderHelpUrl();
  return (
    <InfoPage slug="contact">
      <div className="grid gap-4 sm:grid-cols-2">
        <a href={`mailto:${CONTACT_EMAIL}`} className="plain block rounded-3xl bg-teal-50 p-6 text-ink transition hover:bg-teal-100">
          <span className="block font-display text-xl font-bold">Email us</span>
          <span className="mt-1 block break-all text-teal-700 underline underline-offset-4">{CONTACT_EMAIL}</span>
          <span className="mt-2 block text-base text-ink-soft">Collabs, wholesale, stickers for your event, or just hi.</span>
        </a>
        <a
          href={orderHelp ?? `mailto:${CONTACT_EMAIL}?subject=Order%20help`}
          className="plain block rounded-3xl bg-pop-300/40 p-6 text-ink transition hover:bg-pop-300/60"
        >
          <span className="block font-display text-xl font-bold">Help with an order</span>
          <span className="mt-1 block text-ink-soft underline underline-offset-4">{orderHelp ? "Contact order support" : "Email us your order number"}</span>
          <span className="mt-2 block text-base text-ink-soft">Tracking, damaged items, wrong size shipped, address changes.</span>
        </a>
      </div>
    </InfoPage>
  );
}
