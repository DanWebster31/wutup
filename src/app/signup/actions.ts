"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/formState";
import { clientIp } from "@/lib/rateLimit";
import { addSubscriber, normalizeEmail, recordSignupAttempt, signupAllowed } from "@/lib/signups";

const DONE: FormState = { ok: true, message: "You're on the list 👋" };

export async function subscribe(_: FormState, formData: FormData): Promise<FormState> {
  // Bots fill in every field; people never see this one. Pretend it worked.
  if (String(formData.get("website") ?? "")) return DONE;
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  if (!email) return { error: "That email doesn't look right." };

  const ip = clientIp(Object.fromEntries(headers()));
  if (!(await signupAllowed(ip))) return { error: "Lots of signups from here just now. Try again in an hour." };
  await recordSignupAttempt(ip);

  const source = String(formData.get("source") ?? "").slice(0, 100) || null;
  await addSubscriber(email, source?.startsWith("/") ? source : null);
  revalidatePath("/admin/signups");
  // Same reply for new and already-signed-up emails, so the form doesn't reveal who's on the list.
  return DONE;
}
