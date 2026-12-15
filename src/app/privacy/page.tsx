import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";
import { InfoPage } from "@/components/InfoPage";

// DRAFT — written from what this site's code actually stores (keep it in step: see CLAUDE.md). Not legal
// advice; Dan to review before launch.

export const metadata: Metadata = {
  title: "Privacy",
  description: "What the WutUp? website collects, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy" intro="Short version: we keep very little, we don't sell it, and there's no tracking." updated="December 2026">
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Email signups.</strong> If you sign up in the footer we keep your email address, the date, and which page you signed
          up on. We use it only to send WutUp? news (new drops, restocks). We send those through an email service, which receives the
          list for that purpose.
        </li>
        <li>
          <strong>Your bag.</strong> A cookie called <code>wutup_cart</code> remembers what&apos;s in your bag for 30 days. It holds only
          a cart ID, not who you are.
        </li>
        <li>
          <strong>Spam protection.</strong> To limit abuse of the signup form and admin login we keep a scrambled (hashed) version of
          your IP address for up to a day. It can&apos;t be turned back into your address.
        </li>
        <li>
          <strong>Server logs.</strong> Our hosting provider (Vercel) keeps standard short-term logs, such as IP addresses and pages
          requested, to run and secure the site.
        </li>
      </ul>
      <p>
        No analytics, no advertising cookies, no tracking pixels. Our fonts are served from our own site, so loading a page
        doesn&apos;t contact anyone else except for product images, which come from Fourthwall.
      </p>

      <h2>Checkout and orders</h2>
      <p>
        When you check out you go to Fourthwall&apos;s secure checkout. Fourthwall, our production and fulfilment partner, handles your
        name, address and payment details and makes and ships your order. We never see your card details. Fourthwall&apos;s own privacy
        policy, linked from the checkout page, covers that part.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Unsubscribe from our emails at any time with the link at the bottom of each one.</li>
        <li>
          Want your email deleted entirely, or a copy of what we hold? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and
          we&apos;ll do it.
        </li>
        <li>You can clear the bag cookie by emptying your bag or clearing your browser&apos;s cookies.</li>
      </ul>

      <h2>Kids</h2>
      <p>This site isn&apos;t aimed at children under 13, and we don&apos;t knowingly collect their information.</p>

      <h2>Changes</h2>
      <p>
        If this changes we&apos;ll update this page and the date at the top. Questions? <Link href="/contact">Get in touch</Link>.
      </p>
    </InfoPage>
  );
}
