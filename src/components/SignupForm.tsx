"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { subscribe } from "@/app/signup/actions";
import { useFormAction } from "./useFormAction";

/** Footer email signup. */
export function SignupForm() {
  const pathname = usePathname();
  const { state, pending, onSubmit } = useFormAction(subscribe);

  if (state?.ok) {
    return (
      <p role="status" className="mt-6 max-w-sm bg-teal-50 px-5 py-4 font-display text-lg font-semibold">
        {state.message}
      </p>
    );
  }
  return (
    <form onSubmit={onSubmit} className="mt-6 max-w-md" noValidate>
      <label htmlFor="signup-email" className="font-display text-lg font-semibold">Get the drops first</label>
      <p id="signup-hint" className="mt-1 text-ink-soft">New drops, sticker restocks and the occasional dumb joke.</p>
      <div className="mt-3 flex gap-2">
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          placeholder="you@example.com"
          aria-describedby={`signup-hint signup-note${state?.error ? " signup-error" : ""}`}
          aria-invalid={!!state?.error || undefined}
          className="input min-w-0 flex-1"
        />
        <button aria-disabled={pending} className="btn-primary shrink-0">
          {pending ? "…" : "Sign up"}
        </button>
      </div>
      {/* Hidden from people; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="source" value={pathname} />
      <p aria-live="polite" className="mt-2 text-sm">
        {state?.error && <span id="signup-error" role="alert" className="text-red-700">{state.error}</span>}
      </p>
      <p id="signup-note" className="mt-1 text-sm text-ink-faint">
        No spam, unsubscribe any time. <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy</Link>
      </p>
    </form>
  );
}
