import type { Page } from "@prisma/client";
import { cache } from "react";
import { db } from "./db";

/**
 * The public pages edited in Admin → Pages. Each page's words come from its `Page` row, or the
 * defaults below until one is saved. "text" pages have a body (simple formatting, src/lib/markdown.ts);
 * "listing" pages (shop, characters, lookbook) only have a title and intro above their grid.
 * `showInNav: false` hides the page's links in the header, phone menu and footer; the page itself still works.
 */
export type PageKind = "text" | "listing";
export type PageContent = Omit<Page, "updatedAt">;

type PageDef = {
  slug: string;
  path: string;
  kind: PageKind;
  /** Where its nav link goes: the header (and phone menu), the phone menu's smaller list, and the footer. */
  header?: boolean;
  phoneMore?: boolean;
  defaults: Omit<PageContent, "slug" | "showInNav">;
};

export const PAGE_DEFS: PageDef[] = [
  {
    slug: "shop",
    path: "/shop",
    kind: "listing",
    header: true,
    defaults: { title: "Shop", navLabel: "Shop", intro: "", body: "", updated: "", description: "Every WutUp? tee, hoodie, hat, bag and sticker." },
  },
  {
    slug: "characters",
    path: "/characters",
    kind: "listing",
    header: true,
    defaults: {
      title: "Meet the crew",
      navLabel: "Characters",
      intro: "Everyone here says hi first. Pick a favorite and wear it.",
      body: "",
      updated: "",
      description: "Meet the WutUp? crew: a dog, an octopus, two mugs, two beers, a phone and a bird — all saying WutUp?",
    },
  },
  {
    slug: "lookbook",
    path: "/lookbook",
    kind: "listing",
    header: true,
    defaults: {
      title: "Lookbook",
      navLabel: "Lookbook",
      intro: "WutUp? out in the wild.",
      body: "",
      updated: "",
      description: "WutUp? out in the wild: tees, hoodies and stickers on people who say hi first.",
    },
  },
  {
    slug: "about",
    path: "/about",
    kind: "text",
    header: true,
    defaults: {
      title: "About WutUp?",
      navLabel: "About",
      intro: "One question, asked by a waving, winking hand. That's the whole brand.",
      updated: "",
      description: "WutUp? is a cheeky unisex streetwear and sticker brand built on one idea: say hi first.",
      body: `WutUp? started with a doodle: a hand mid-wave, one eye winking, asking the only question that matters when you run into someone. It turned into stickers, then tees, then a whole crew of characters who can't stop saying hi.

## Say hi first
Everything we make is a small excuse to start a conversation. Wear it to the coffee line, stick it on your laptop, slap it on a water bottle. Somebody's going to ask **"wutup?"** back.

## The crew
The hand has company: a dog, an octopus, two mugs, two beers, a phone and a bird. Each one says WutUp? in their own way. [Meet them all](/characters).

## How it's made
Every piece is printed to order by our production partner, Fourthwall, so nothing sits in a warehouse and nothing gets thrown away unsold. Unisex sizes, soft blanks, bold prints. Details are on the [Shipping & Returns](/shipping-returns) page.

[Shop the drop](/shop) or [say hi](/contact).`,
    },
  },
  {
    slug: "contact",
    path: "/contact",
    kind: "text",
    phoneMore: true,
    defaults: {
      title: "Say hi",
      navLabel: "Contact",
      intro: "We read everything. Pick the quickest route below.",
      updated: "",
      description: "Questions, collabs or order help: here's how to reach WutUp?.",
      body: `## Quick answers

### Where's my order?
You'll get an email with a tracking link as soon as it ships. Everything is printed to order, so allow a few days before it leaves. Typical times are on [Shipping & Returns](/shipping-returns).

### Something arrived damaged or misprinted
Sorry! Send a photo with your order number through [order support](order-help) within 30 days of delivery and it'll be replaced or refunded.

### Can I swap sizes?
Because each piece is made just for you, returns for a different size aren't possible. Check the size guide on each product before ordering.

### Wholesale, collabs and events
Love it. Email {email} with what you have in mind.`,
    },
  },
  {
    slug: "shipping-returns",
    path: "/shipping-returns",
    kind: "text",
    phoneMore: true,
    defaults: {
      title: "Shipping & Returns",
      navLabel: "Shipping & Returns",
      intro: "Every WutUp? piece is printed to order and shipped by our production partner, Fourthwall. Here's what to expect.",
      updated: "December 2026",
      description: "How WutUp? orders are made and shipped, delivery times, and what to do if something's wrong.",
      body: `## Making and shipping
- **Production:** 2–5 business days. Your order is printed just for you.
- **United States:** usually 3–7 business days in transit after that (about 5–12 business days in all).
- **Everywhere else:** we ship worldwide. Allow 2–4 weeks after production.
- **Tracking:** you'll get an email with a tracking link as soon as your order ships.
- Orders with several items may arrive in more than one package.

## Customs and duties
For orders to the EU, any duty is collected at checkout. For the UK and other countries, duties and taxes (if any) are charged by the carrier on delivery and are paid by the buyer.

## Returns and exchanges
Because everything is made to order, we can't take returns for a change of mind or a different size. Please check the size guide on each product before you order.

**Damaged, defective, misprinted, or the wrong size sent?** That's on us. Contact [order support](order-help) within **30 days of delivery** with your order number and a photo of the problem, and we'll send a replacement or a refund.

Buyers in the EU, EEA and UK also have a 14-day right to withdraw from a purchase for eligible items; personalised or custom items are excluded.

## Lost, missing or returned packages
- **Tracking hasn't moved:** if there's no update for 2 weeks (US) or 3 weeks (international), contact [order support](order-help) with your order number. If it's confirmed lost, it'll be replaced or refunded.
- **Marked delivered but not there:** check with neighbours and wait 2 business days (carriers sometimes mark a package early), then get in touch. Replacements in this case aren't guaranteed.
- **Wrong address:** please double-check it at checkout. If a package comes back because of an incorrect or incomplete address, re-sending is at our partner's discretion.

## Questions
Order questions go fastest through [order support](order-help). For anything else, email {email}.`,
    },
  },
  {
    slug: "privacy",
    path: "/privacy",
    kind: "text",
    defaults: {
      title: "Privacy",
      navLabel: "Privacy",
      intro: "Short version: we keep very little, we don't sell it, and there's no tracking.",
      updated: "December 2026",
      description: "What the WutUp? website collects, why, and how to have it removed.",
      body: `## What we collect
- **Email signups.** If you sign up in the footer we keep your email address, the date, and which page you signed up on. We use it only to send WutUp? news (new drops, restocks). We send those through an email service, which receives the list for that purpose.
- **Your bag.** A cookie called \`wutup_cart\` remembers what's in your bag for 30 days. It holds only a cart ID, not who you are.
- **Spam protection.** To limit abuse of the signup form and admin login we keep a scrambled (hashed) version of your IP address for up to a day. It can't be turned back into your address.
- **Server logs.** Our hosting provider (Vercel) keeps standard short-term logs, such as IP addresses and pages requested, to run and secure the site.

No analytics, no advertising cookies, no tracking pixels. Our fonts are served from our own site, so loading a page doesn't contact anyone else except for product images, which come from Fourthwall.

## Checkout and orders
When you check out you go to Fourthwall's secure checkout. Fourthwall, our production and fulfilment partner, handles your name, address and payment details and makes and ships your order. We never see your card details. Fourthwall's own privacy policy, linked from the checkout page, covers that part.

## Your choices
- Unsubscribe from our emails at any time with the link at the bottom of each one.
- Want your email deleted entirely, or a copy of what we hold? Email {email} and we'll do it.
- You can clear the bag cookie by emptying your bag or clearing your browser's cookies.

## Kids
This site isn't aimed at children under 13, and we don't knowingly collect their information.

## Changes
If this changes we'll update this page and the date at the top. Questions? [Get in touch](/contact).`,
    },
  },
];

export const pageDef = (slug: string) => PAGE_DEFS.find((d) => d.slug === slug);

const withDefaults = (def: PageDef, row: Page | undefined): PageContent =>
  row
    ? { slug: row.slug, title: row.title, navLabel: row.navLabel, intro: row.intro, body: row.body, updated: row.updated, description: row.description, showInNav: row.showInNav }
    : { slug: def.slug, showInNav: true, ...def.defaults };

/** Every page's content, in nav order. One read per request (the nav and the page share it). */
export const getPages = cache(async () => {
  const rows = new Map((await db.page.findMany()).map((r) => [r.slug, r]));
  return PAGE_DEFS.map((def) => ({ def, content: withDefaults(def, rows.get(def.slug)) }));
});

export async function getPage(slug: string): Promise<PageContent> {
  const page = (await getPages()).find((p) => p.def.slug === slug);
  if (!page) throw new Error(`Unknown page: ${slug}`);
  return page.content;
}

export type NavLink = { href: string; label: string };

/** The nav links for the pages that are switched on. */
export async function getNav() {
  const shown = (await getPages()).filter((p) => p.content.showInNav);
  const link = ({ def, content }: (typeof shown)[number]): NavLink => ({ href: def.path, label: content.navLabel });
  return {
    header: shown.filter((p) => p.def.header).map(link),
    phoneMore: shown.filter((p) => p.def.phoneMore).map(link),
    footer: shown.map(link),
  };
}
