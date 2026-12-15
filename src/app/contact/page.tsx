import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, orderHelpUrl } from "@/lib/site";
import { InfoPage } from "@/components/InfoPage";

// DRAFT wording — Dan to review.

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions, collabs or order help: here's how to reach WutUp?.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const orderHelp = orderHelpUrl();
  return (
    <InfoPage title="Say hi" intro="We read everything. Pick the quickest route below.">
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

      <h2>Quick answers</h2>
      <h3>Where&apos;s my order?</h3>
      <p>
        You&apos;ll get an email with a tracking link as soon as it ships. Everything is printed to order, so allow a few days before it
        leaves. Typical times are on <Link href="/shipping-returns">Shipping &amp; Returns</Link>.
      </p>
      <h3>Something arrived damaged or misprinted</h3>
      <p>
        Sorry! Send a photo with your order number through order support within 30 days of delivery and it&apos;ll be replaced or refunded.
      </p>
      <h3>Can I swap sizes?</h3>
      <p>
        Because each piece is made just for you, returns for a different size aren&apos;t possible. Check the size guide on each product
        before ordering.
      </p>
      <h3>Wholesale, collabs and events</h3>
      <p>
        Love it. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with what you have in mind.
      </p>
    </InfoPage>
  );
}
