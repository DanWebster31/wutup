import type { SiteContent } from "@prisma/client";
import { cache } from "react";
import { db } from "./db";

/** The street-art header shown when Admin → Homepage has no hero image. Same art as the Fourthwall shop. */
export const DEFAULT_HERO_IMAGE = "/home/hero.jpg";
/** The light brick texture behind page content when Admin → Homepage has no content background. */
export const DEFAULT_CONTENT_BACKGROUND = "/home/brick.jpg";

export const DEFAULT_CONTENT: Omit<SiteContent, "updatedAt"> = {
  id: "site",
  announcementOn: false,
  announcementText: "",
  announcementLink: null,
  heroScenesOn: true,
  heroImage: null,
  heroHeadline: "Silly Swag for Silly Folks",
  heroSubhead: "",
  heroButtonText: "Shop the drop",
  heroButtonLink: "/shop",
  featuredCollection: null,
  featuredHeading: null,
  contentBackground: null,
  contentBackgroundOn: true,
  metaTitle: "",
  metaDescription: "",
};

export { DEFAULT_META_DESCRIPTION, DEFAULT_META_TITLE } from "./content-defaults";

/** The editable site content (Admin → Homepage), or the defaults before anything is saved. */
// cache(): the layout (announcement bar, content background) and the page share one read per request.
export const getContent = cache(async () => {
  return (await db.siteContent.findUnique({ where: { id: "site" } })) ?? DEFAULT_CONTENT;
});
