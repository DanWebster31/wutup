import type { SiteContent } from "@prisma/client";
import { db } from "./db";

export const DEFAULT_CONTENT: Omit<SiteContent, "updatedAt"> = {
  id: "site",
  announcementOn: false,
  announcementText: "",
  announcementLink: null,
  heroImage: null,
  heroHeadline: "WutUp?",
  heroSubhead: "Cheeky streetwear & stickers for people who say hi first.",
  heroButtonText: "Shop the drop",
  heroButtonLink: "/shop",
  featuredCollection: null,
  featuredHeading: null,
};

/** The editable site content (Admin → Homepage), or the defaults before anything is saved. */
export async function getContent() {
  return (await db.siteContent.findUnique({ where: { id: "site" } })) ?? DEFAULT_CONTENT;
}
