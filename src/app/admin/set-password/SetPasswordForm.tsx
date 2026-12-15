"use client";

import { setPasswordWithLink } from "../password-actions";
import { useFormAction } from "@/components/useFormAction";

export function SetPasswordForm({ token, username, minLength }: { token: string; username: string; minLength: number }) {
  const { state, pending, onSubmit } = useFormAction(setPasswordWithLink);
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <input type="hidden" name="token" value={token} />
      {/* Lets password managers save the new password under the right username. */}
      <input type="text" name="username" value={username} autoComplete="username" readOnly hidden />
      <div>
        <label htmlFor="password" className="label">New password</label>
        <input id="password" name="password" type="password" required minLength={minLength} maxLength={200} autoComplete="new-password" className="input" aria-describedby="pw-hint" />
        <p id="pw-hint" className="mt-1 text-sm text-ink-soft">At least {minLength} characters. A short sentence works well.</p>
      </div>
      <div>
        <label htmlFor="confirm" className="label">Type it again</label>
        <input id="confirm" name="confirm" type="password" required minLength={minLength} maxLength={200} autoComplete="new-password" className="input" />
      </div>
      {state?.error && <p role="alert" className="rounded-2xl bg-pop-300/40 px-4 py-2 text-sm">{state.error}</p>}
      <button aria-disabled={pending} className="btn-dark w-full">{pending ? "Saving…" : "Save password"}</button>
    </form>
  );
}
