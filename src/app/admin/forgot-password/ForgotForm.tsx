"use client";

import Link from "next/link";
import { requestPasswordReset } from "../password-actions";
import { useFormAction } from "@/components/useFormAction";

export function ForgotForm() {
  const { state, pending, onSubmit } = useFormAction(requestPasswordReset);
  if (state?.ok) {
    return (
      <div className="mt-6 space-y-4 text-center">
        <p role="status" className="rounded-2xl bg-teal-50 px-4 py-3">
          If that&apos;s an admin account, a link to choose a new password is on its way to its email. It works for 1 hour.
        </p>
        <Link href="/admin/login" className="font-semibold underline underline-offset-4 hover:text-teal-700">Back to log in</Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <p className="text-center text-ink-soft">We&apos;ll email you a link to choose a new one.</p>
      <div>
        <label htmlFor="login" className="label">Username or email</label>
        <input id="login" name="login" type="text" required autoComplete="username" autoCapitalize="none" spellCheck={false} className="input" />
      </div>
      {state?.error && <p role="alert" className="rounded-2xl bg-pop-300/40 px-4 py-2 text-sm">{state.error}</p>}
      <button aria-disabled={pending} className="btn-dark w-full">{pending ? "Sending…" : "Email me a link"}</button>
      <p className="text-center text-sm">
        <Link href="/admin/login" className="font-semibold underline underline-offset-4 hover:text-teal-700">Back to log in</Link>
      </p>
    </form>
  );
}
