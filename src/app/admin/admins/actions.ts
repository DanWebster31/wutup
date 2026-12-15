"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { emailLayout, sendEmail } from "@/lib/email";
import type { FormState } from "@/lib/formState";
import { createPasswordLink } from "@/lib/passwordTokens";
import { normalizeEmail } from "@/lib/signups";
import { requireOwner } from "../guard";

/** Result of adding an admin or resending their link. `link` only when the email couldn't be sent. */
export type InviteState = (FormState & { link?: string; to?: string }) | undefined;

const HANDLE = /^[a-z0-9][a-z0-9_.-]{1,29}$/;

/** Emails a 7-day setup link. If email isn't set up (or fails), hands the link back for the owner to pass on. */
async function sendSetupLink(user: { id: string; name: string; email: string; handle: string }, inviter: string): Promise<InviteState> {
  const url = await createPasswordLink(user.id, "setup");
  const sent = await sendEmail({
    to: user.email,
    subject: "You're a WutUp? admin 👋",
    text: `Hi ${user.name},\n\n${inviter} made you an admin of the WutUp? website. Choose your password here (the link works for 7 days, once):\n${url}\n\nThen log in at /admin with the username "${user.handle}" or this email.`,
    html: emailLayout({
      heading: "You're a WutUp? admin 👋",
      body: `Hi ${user.name}, ${inviter} made you an admin of the WutUp? website. Choose a password to get started — then log in with the username "${user.handle}" or this email. The link works for 7 days, once.`,
      button: { label: "Choose my password", url },
      footer: "Not expecting this? Ignore this email and nothing happens.",
    }),
  });
  return sent
    ? { ok: true, message: `Sent ${user.name} a link to set their password ✓` }
    : { ok: true, message: `Email isn't set up, so send ${user.name} this link yourself (it works once, for 7 days):`, link: url, to: user.email };
}

export async function addAdmin(_: InviteState, formData: FormData): Promise<InviteState> {
  const owner = await requireOwner();
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const handle = String(formData.get("handle") ?? "").trim().toLowerCase().replace(/^@/, "") || email?.split("@")[0]?.replace(/[^a-z0-9_.-]/g, "") || "";
  if (!name) return { error: "Add their name." };
  if (!email) return { error: "That email doesn't look right." };
  if (!HANDLE.test(handle)) return { error: "Usernames are 2–30 letters, numbers, dots, dashes or underscores." };
  const clash = await db.user.findFirst({ where: { OR: [{ email }, { handle }] } });
  if (clash) return { error: clash.email === email ? `${email} is already an admin.` : `The username "${handle}" is taken. Pick another.` };

  const user = await db.user.create({ data: { name, email, handle, role: "admin" } });
  revalidatePath("/admin/admins");
  return sendSetupLink(user, owner.name);
}

/** A fresh setup link (the old one stops working). Also how an admin who's locked out gets back in. */
export async function resendSetupLink(userId: string): Promise<InviteState> {
  const owner = await requireOwner();
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "admin") return { error: "That admin isn't here any more." };
  return sendSetupLink(user, owner.name);
}

/** Removes an admin's account entirely (WutUp? has no member accounts). Their sessions stop working at once. */
export async function removeAdmin(userId: string): Promise<FormState> {
  const owner = await requireOwner();
  if (userId === owner.id) return { error: "You can't remove yourself." };
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return { ok: true };
  if (user.role !== "admin") return { error: "The owner can't be removed here. Use npm run admin:owner to change owners." };
  await db.user.delete({ where: { id: userId } });
  revalidatePath("/admin/admins");
  return { ok: true };
}
