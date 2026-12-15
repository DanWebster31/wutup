"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { emailLayout, sendEmail } from "@/lib/email";
import type { FormState } from "@/lib/formState";
import { MIN_PASSWORD, createPasswordLink, recentResets, redeemPasswordLink } from "@/lib/passwordTokens";

const RESETS_PER_HOUR = 3;

/**
 * Forgot password: emails a 1-hour link. Same reply whether or not the account exists, so it can't be
 * used to find out who the admins are.
 */
export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const login = String(formData.get("login") ?? "").trim().toLowerCase().replace(/^@/, "");
  if (!login) return { error: "Enter your username or email." };
  const user = await db.user.findUnique({ where: login.includes("@") ? { email: login } : { handle: login } });
  if (user && (user.role === "owner" || user.role === "admin") && (await recentResets(user.id)) < RESETS_PER_HOUR) {
    const url = await createPasswordLink(user.id, "reset");
    await sendEmail({
      to: user.email,
      subject: "Reset your WutUp? admin password",
      text: `Hi ${user.name},\n\nChoose a new password here (the link works for 1 hour, once):\n${url}\n\nIf you didn't ask for this, ignore this email — your password won't change.`,
      html: emailLayout({
        heading: "Reset your password",
        body: `Hi ${user.name}, tap the button to choose a new password for the WutUp? admin. The link works for 1 hour, once.`,
        button: { label: "Choose a new password", url },
        footer: "Didn't ask for this? Ignore this email — your password won't change.",
      }),
    });
  }
  return { ok: true };
}

/** Set-password page (new admins and resets). On success, off to the login form. */
export async function setPasswordWithLink(_: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { error: `Use at least ${MIN_PASSWORD} characters.` };
  if (password.length > 200) return { error: "That's too long." };
  if (password !== formData.get("confirm")) return { error: "Those passwords don't match." };
  const handle = await redeemPasswordLink(token, password);
  if (!handle) return { error: "This link has expired or was already used. Ask for a new one." };
  redirect(`/admin/login?set=1&u=${encodeURIComponent(handle)}`);
}
