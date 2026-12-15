"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState, useTransition } from "react";
import { rateLimitMessage } from "@/lib/authMessages";

export function AdminLoginForm({ next, username, justSet }: { next: string; username: string; justSet: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const formData = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await signIn("credentials", {
        login: formData.get("login"),
        password: formData.get("password"),
        redirect: false,
      });
      if (res?.error) return setError(rateLimitMessage(res.error) ?? "That username and password don't match.");
      // Full load so the admin pages render with the new session.
      window.location.href = next;
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      {justSet && (
        <p role="status" className="rounded-2xl bg-teal-50 px-4 py-3 text-sm">
          Password saved ✓ Log in with it now.
        </p>
      )}
      <div>
        <label htmlFor="login" className="label">Username or email</label>
        <input
          id="login"
          name="login"
          type="text"
          required
          defaultValue={username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" autoFocus={!!username} className="input" />
      </div>
      {error && <p role="alert" className="rounded-2xl bg-pop-300/40 px-4 py-2 text-sm">{error}</p>}
      <button aria-disabled={pending} className="btn-dark w-full">
        {pending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-center text-sm">
        <Link href="/admin/forgot-password" className="font-semibold underline underline-offset-4 hover:text-teal-700">
          Forgot password?
        </Link>
      </p>
    </form>
  );
}
