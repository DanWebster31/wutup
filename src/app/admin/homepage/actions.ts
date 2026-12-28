"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCollection } from "@/lib/fourthwall";
import type { FormState } from "@/lib/formState";
import { cleanLink } from "@/lib/links";
import { deleteStoredFiles, savePhoto } from "@/lib/storage";
import { isUpload } from "@/lib/upload";
import { requireAdmin } from "../guard";

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);

/** Admin → Homepage: announcement bar, hero, featured drop and content background (the one SiteContent row). */
export async function saveHomepage(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const current = await db.siteContent.findUnique({ where: { id: "site" } });

  const announcementOn = formData.get("announcementOn") === "on";
  const announcementText = text(formData, "announcementText", 140);
  const announcementLinkRaw = text(formData, "announcementLink", 300);
  const announcementLink = announcementLinkRaw ? cleanLink(announcementLinkRaw) : null;
  if (announcementOn && !announcementText) return { error: "Write the announcement, or switch the bar off." };
  if (announcementLinkRaw && !announcementLink) return { error: "The announcement link should be a page here (like /shop) or a full https:// address." };

  const heroHeadline = text(formData, "heroHeadline", 80);
  const heroSubhead = text(formData, "heroSubhead", 200);
  const heroButtonText = text(formData, "heroButtonText", 40);
  const heroButtonLinkRaw = text(formData, "heroButtonLink", 300);
  const heroButtonLink = cleanLink(heroButtonLinkRaw || "/shop");
  if (!heroHeadline) return { error: "The hero needs a headline." };
  if (!heroButtonText) return { error: "The hero button needs some words." };
  if (!heroButtonLink) return { error: "The hero button link should be a page here (like /shop) or a full https:// address." };

  const featuredCollection = text(formData, "featuredCollection", 100) || null;
  const featuredHeading = text(formData, "featuredHeading", 80) || null;
  if (featuredCollection && !(await getCollection(featuredCollection).catch(() => null))) {
    return { error: "That collection isn't in Fourthwall any more. Pick another." };
  }

  // Pictures: a new upload replaces the old one; "remove" clears it (back to the default).
  const heroImage = await picture(formData, "heroImage", current?.heroImage ?? null);
  if (typeof heroImage === "object" && heroImage) return heroImage;
  const contentBackground = await picture(formData, "contentBackground", current?.contentBackground ?? null);
  if (typeof contentBackground === "object" && contentBackground) return contentBackground;
  const contentBackgroundOn = formData.get("contentBackgroundOn") === "on";
  const metaTitle = text(formData, "metaTitle", 70);
  const metaDescription = text(formData, "metaDescription", 200);

  const data = {
    announcementOn,
    announcementText,
    announcementLink,
    heroScenesOn: formData.get("heroScenesOn") === "on",
    heroImage,
    heroHeadline,
    heroSubhead,
    heroButtonText,
    heroButtonLink,
    featuredCollection,
    featuredHeading,
    contentBackground,
    contentBackgroundOn,
    metaTitle,
    metaDescription,
  };
  await db.siteContent.upsert({ where: { id: "site" }, update: data, create: { id: "site", ...data } });
  const replaced = [current?.heroImage, current?.contentBackground].filter(
    (url): url is string => !!url && url !== heroImage && url !== contentBackground,
  );
  if (replaced.length) await deleteStoredFiles(replaced);

  // The announcement bar and content background are on every page, so refresh them all.
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved ✓" };
}

/** The URL to keep for an image field: a new upload's, null if removed, else the current one. Errors come back as FormState. */
async function picture(formData: FormData, name: string, current: string | null): Promise<string | null | FormState> {
  const upload = formData.get(name);
  if (isUpload(upload)) {
    try {
      return await savePhoto(upload);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "The photo didn't upload." };
    }
  }
  if (formData.get(`remove${name[0]!.toUpperCase()}${name.slice(1)}`) === "on") return null;
  return current;
}
