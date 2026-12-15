"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/formState";
import { requireAdmin } from "../guard";

/** Unsubscribed people stay on the list (so you can see they left) but are left out of the export. */
export async function setSubscribed(id: string, subscribed: boolean): Promise<FormState> {
  await requireAdmin();
  await db.subscriber.updateMany({ where: { id }, data: { unsubscribedAt: subscribed ? null : new Date() } });
  revalidatePath("/admin/signups");
  return { ok: true };
}

/** For "delete my data" requests: removes the email completely. */
export async function deleteSubscriber(id: string): Promise<FormState> {
  await requireAdmin();
  await db.subscriber.deleteMany({ where: { id } });
  revalidatePath("/admin/signups");
  return { ok: true };
}
