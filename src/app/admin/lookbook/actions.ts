"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/fourthwall";
import type { FormState } from "@/lib/formState";
import { deleteStoredFiles, savePhoto } from "@/lib/storage";
import { isUpload } from "@/lib/upload";
import { requireAdmin } from "../guard";

function refresh() {
  revalidatePath("/");
  revalidatePath("/lookbook");
}

const size = (value: FormDataEntryValue | null) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 20000 ? n : null;
};

/** One photo per call (the page sends a batch one at a time). New photos go to the top. */
export async function addLookbookPhoto(formData: FormData): Promise<FormState> {
  await requireAdmin();
  const file = formData.get("photo");
  if (!isUpload(file)) return { error: "No photo came through." };
  let image: string;
  try {
    image = await savePhoto(file);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "The photo didn't upload." };
  }
  const first = await db.lookbookPhoto.aggregate({ _min: { sortOrder: true } });
  await db.lookbookPhoto.create({
    data: { image, width: size(formData.get("width")), height: size(formData.get("height")), sortOrder: (first._min.sortOrder ?? 1) - 1 },
  });
  refresh();
  return { ok: true };
}

export async function saveLookbookPhoto(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const caption = String(formData.get("caption") ?? "").trim().slice(0, 200);
  const productSlug = String(formData.get("productSlug") ?? "").trim() || null;
  if (productSlug && !(await getProduct(productSlug).catch(() => null))) return { error: "That product isn't in Fourthwall any more." };
  const updated = await db.lookbookPhoto.updateMany({ where: { id }, data: { caption, productSlug } });
  if (!updated.count) return { error: "That photo was deleted." };
  refresh();
  return { ok: true, message: "Saved ✓" };
}

export async function deleteLookbookPhoto(id: string): Promise<FormState> {
  await requireAdmin();
  const photo = await db.lookbookPhoto.findUnique({ where: { id } });
  if (!photo) return { ok: true };
  await db.lookbookPhoto.delete({ where: { id } });
  await deleteStoredFiles([photo.image]);
  refresh();
  return { ok: true };
}

/** up/down swaps with the neighbour; top moves it first. sortOrder is renumbered 0…n. */
export async function moveLookbookPhoto(id: string, to: "up" | "down" | "top"): Promise<FormState> {
  await requireAdmin();
  const list = await db.lookbookPhoto.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true } });
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return { ok: true };
  if (to === "top") list.unshift(...list.splice(i, 1));
  else {
    const j = to === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= list.length) return { ok: true };
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  await db.$transaction(list.map((p, sortOrder) => db.lookbookPhoto.update({ where: { id: p.id }, data: { sortOrder } })));
  refresh();
  return { ok: true };
}
