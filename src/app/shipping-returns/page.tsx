import type { Metadata } from "next";
import { CONTACT_EMAIL, orderHelpUrl } from "@/lib/site";
import { InfoPage } from "@/components/InfoPage";

// DRAFT — based on Fourthwall's default buyer terms for Fourthwall-fulfilled products, as published on
// help.fourthwall.com and fourthwall.com/terms-of-service (checked Dec 2026). Dan: re-check before
// launch and whenever Fourthwall changes them.

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "How WutUp? orders are made and shipped, delivery times, and what to do if something's wrong.",
  alternates: { canonical: "/shipping-returns" },
};

export default function ShippingReturnsPage() {
  const orderHelp = orderHelpUrl();
  const support = orderHelp ? (
    <a href={orderHelp}>order support</a>
  ) : (
    <a href={`mailto:${CONTACT_EMAIL}?subject=Order%20help`}>{CONTACT_EMAIL}</a>
  );
  return (
    <InfoPage
      title="Shipping & Returns"
      intro="Every WutUp? piece is printed to order and shipped by our production partner, Fourthwall. Here's what to expect."
      updated="December 2026"
    >
      <h2>Making and shipping</h2>
      <ul>
        <li>
          <strong>Production:</strong> 2–5 business days. Your order is printed just for you.
        </li>
        <li>
          <strong>United States:</strong> usually 3–7 business days in transit after that (about 5–12 business days in all).
        </li>
        <li>
          <strong>Everywhere else:</strong> we ship worldwide. Allow 2–4 weeks after production.
        </li>
        <li>
          <strong>Tracking:</strong> you&apos;ll get an email with a tracking link as soon as your order ships.
        </li>
        <li>Orders with several items may arrive in more than one package.</li>
      </ul>

      <h2>Customs and duties</h2>
      <p>
        For orders to the EU, any duty is collected at checkout. For the UK and other countries, duties and taxes (if any) are charged
        by the carrier on delivery and are paid by the buyer.
      </p>

      <h2>Returns and exchanges</h2>
      <p>
        Because everything is made to order, we can&apos;t take returns for a change of mind or a different size. Please check the size
        guide on each product before you order.
      </p>
      <p>
        <strong>Damaged, defective, misprinted, or the wrong size sent?</strong> That&apos;s on us. Contact {support} within{" "}
        <strong>30 days of delivery</strong> with your order number and a photo of the problem, and we&apos;ll send a replacement or a
        refund.
      </p>
      <p>
        Buyers in the EU, EEA and UK also have a 14-day right to withdraw from a purchase for eligible items; personalised or custom
        items are excluded.
      </p>

      <h2>Lost, missing or returned packages</h2>
      <ul>
        <li>
          <strong>Tracking hasn&apos;t moved:</strong> if there&apos;s no update for 2 weeks (US) or 3 weeks (international), contact {support}{" "}
          with your order number. If it&apos;s confirmed lost, it&apos;ll be replaced or refunded.
        </li>
        <li>
          <strong>Marked delivered but not there:</strong> check with neighbours and wait 2 business days (carriers sometimes mark a
          package early), then get in touch. Replacements in this case aren&apos;t guaranteed.
        </li>
        <li>
          <strong>Wrong address:</strong> please double-check it at checkout. If a package comes back because of an incorrect or
          incomplete address, re-sending is at our partner&apos;s discretion.
        </li>
      </ul>

      <h2>Questions</h2>
      <p>
        Order questions go fastest through {support}. For anything else, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </InfoPage>
  );
}
