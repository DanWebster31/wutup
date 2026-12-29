"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import type { FormState } from "@/lib/formState";
import { usingDemoProducts } from "@/lib/fourthwall";
import { requireAdmin } from "./guard";

/** Admin → Overview → Refresh store: drops the saved Fourthwall data and pages, so the next visit gets everything fresh. */
export async function refreshStore(): Promise<FormState> {
  await requireAdmin();
  if (usingDemoProducts()) return { error: "The shop is showing demo products, so there's nothing to refresh." };
  revalidateTag(TAGS.products);
  revalidateTag(TAGS.collections);
  revalidatePath("/", "layout");
  return { ok: true, message: "Refreshed ✓ Open the shop and reload the page to see it." };
}
