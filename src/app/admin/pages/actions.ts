"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/formState";
import { getPage, pageDef } from "@/lib/pages";
import { requireAdmin } from "../guard";

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);

// Nav links are on every page, and each page reads its own words: refresh everything.
const refresh = () => revalidatePath("/", "layout");

/** Admin → Pages → a page: its words and whether it's in the nav. */
export async function savePage(slug: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const def = pageDef(slug);
  if (!def) return { error: "That page doesn't exist." };

  const data = {
    title: text(formData, "title", 80),
    navLabel: text(formData, "navLabel", 30),
    intro: text(formData, "intro", 300),
    body: def.kind === "text" ? String(formData.get("body") ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 20000) : "",
    updated: def.kind === "text" ? text(formData, "updated", 40) : "",
    description: text(formData, "description", 200),
    showInNav: formData.get("showInNav") === "on",
  };
  if (!data.title) return { error: "The page needs a title." };
  if (!data.navLabel) return { error: "The page needs a name for the nav." };

  await db.page.upsert({ where: { slug }, update: data, create: { slug, ...data } });
  refresh();
  return { ok: true, message: "Saved ✓" };
}

/** The Show in nav checkbox on Admin → Pages, Characters and Lookbook (saves at once). */
export async function setShowInNav(slug: string, showInNav: boolean): Promise<FormState> {
  await requireAdmin();
  if (!pageDef(slug)) return { error: "That page doesn't exist." };
  const current = await getPage(slug);
  await db.page.upsert({ where: { slug }, update: { showInNav }, create: { ...current, slug, showInNav } });
  refresh();
  return { ok: true, message: showInNav ? "In the nav ✓" : "Hidden from the nav ✓" };
}

/** Puts back the page's original words (keeps Show in nav as it is). */
export async function resetPage(slug: string): Promise<FormState> {
  await requireAdmin();
  const def = pageDef(slug);
  if (!def) return { error: "That page doesn't exist." };
  const { showInNav } = await getPage(slug);
  await db.page.upsert({ where: { slug }, update: { ...def.defaults }, create: { slug, ...def.defaults, showInNav } });
  refresh();
  return { ok: true, message: "Original words put back ✓" };
}
