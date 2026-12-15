"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { subscribe } from "@/app/signup/actions";
import { useFormAction } from "./useFormAction";

/** Footer email signup. On a dark background. */
export function SignupForm() {
  const pathname = usePathname();
  const { state, pending, onSubmit } = useFormAction(subscribe);

  if (state?.ok) {
    return (
      <p role="status" className="mt-6 max-w-sm rounded-3xl bg-teal-500/20 px-5 py-4 font-display text-lg font-semibold">
        {state.message}
      </p>
    );
  }
  return (
    <form onSubmit={onSubmit} className="mt-6 max-w-md" noValidate>
      <label htmlFor="signup-email" className="font-display text-lg font-semibold">Get the drops first</label>
      <p id="signup-hint" className="mt-1 text-white/80">New drops, sticker restocks and the occasional dumb joke.</p>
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
          className="min-w-0 flex-1 rounded-full border-2 border-white/30 bg-white/10 px-5 py-3 text-white placeholder:text-white/60 focus:border-teal-300 focus:outline-none"
        />
        <button aria-disabled={pending} className="btn shrink-0 bg-teal-300 text-ink hover:bg-white">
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
        {state?.error && <span id="signup-error" role="alert" className="text-pop-300">{state.error}</span>}
      </p>
      <p id="signup-note" className="mt-1 text-sm text-white/60">
        No spam, unsubscribe any time. <Link href="/privacy" className="underline underline-offset-2 hover:text-white">Privacy</Link>
      </p>
    </form>
  );
}
