"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCollection } from "@/lib/fourthwall";
import type { FormState } from "@/lib/formState";
import { slugify } from "@/lib/slug";
import { deleteStoredFiles, savePhoto } from "@/lib/storage";
import { isUpload } from "@/lib/upload";
import { requireAdmin } from "../guard";

/** Everywhere characters show: home strip, /characters, their pages, and /shop (which hides character collections). */
function refresh(...slugs: (string | null | undefined)[]) {
  revalidatePath("/");
  revalidatePath("/characters");
  revalidatePath("/shop");
  revalidatePath("/sitemap.xml");
  for (const slug of slugs) if (slug) revalidatePath(`/characters/${slug}`);
}

export async function saveCharacter(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const current = id ? await db.character.findUnique({ where: { id } }) : null;
  if (id && !current) return { error: "That character was deleted. Go back to the list." };

  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const description = String(formData.get("description") ?? "").trim().slice(0, 1500);
  const collection = String(formData.get("collection") ?? "").trim() || null;
  const published = formData.get("published") === "on";
  if (!name) return { error: "Give them a name." };
  if (!slug) return { error: "The web address needs some letters or numbers." };
  const taken = await db.character.findUnique({ where: { slug } });
  if (taken && taken.id !== id) return { error: `Another character already uses /characters/${slug}. Change the web address.` };
  if (collection && !(await getCollection(collection).catch(() => null))) return { error: "That collection isn't in Fourthwall any more. Pick another." };

  let image = current?.image ?? null;
  const upload = formData.get("image");
  if (isUpload(upload)) {
    try {
      image = await savePhoto(upload);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "The image didn't upload." };
    }
  } else if (formData.get("removeImage") === "on") {
    image = null;
  }

  const data = { name, slug, description, collection, published, image };
  if (current) {
    await db.character.update({ where: { id: current.id }, data });
    if (current.image && current.image !== image) await deleteStoredFiles([current.image]);
  } else {
    const last = await db.character.aggregate({ _max: { sortOrder: true } });
    await db.character.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
  }
  refresh(slug, current?.slug);
  redirect("/admin/characters?saved=1");
}

export async function deleteCharacter(id: string): Promise<FormState> {
  await requireAdmin();
  const character = await db.character.findUnique({ where: { id } });
  if (!character) return { ok: true };
  await db.character.delete({ where: { id } });
  await deleteStoredFiles([character.image]);
  refresh(character.slug);
  redirect("/admin/characters?deleted=1");
}

/** Swaps a character with its neighbour in the list (and tidies sortOrder to 0, 1, 2…). */
export async function moveCharacter(id: string, direction: "up" | "down"): Promise<FormState> {
  await requireAdmin();
  const list = await db.character.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true } });
  const i = list.findIndex((c) => c.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return { ok: true };
  [list[i], list[j]] = [list[j]!, list[i]!];
  await db.$transaction(list.map((c, sortOrder) => db.character.update({ where: { id: c.id }, data: { sortOrder } })));
  refresh();
  return { ok: true };
}
