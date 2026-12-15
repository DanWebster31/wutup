"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useFormAction } from "@/components/useFormAction";
import { Field } from "@/components/admin/Field";
import { addAdmin, removeAdmin, resendSetupLink, type InviteState } from "./actions";

/** The outcome of an invite: a confirmation, or (no email set up) the link to pass on, with a Copy button. */
function InviteResult({ state }: { state: InviteState }) {
  const [copied, setCopied] = useState(false);
  if (state?.error) return <p role="alert" className="rounded-2xl bg-pop-300/40 px-4 py-2 text-sm">{state.error}</p>;
  if (!state?.ok) return null;
  return (
    <div role="status" className="rounded-2xl bg-teal-50 px-4 py-3 text-sm">
      <p>{state.message}</p>
      {state.link && (
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input readOnly value={state.link} aria-label={`Setup link for ${state.to}`} className="input py-2 font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
          <button
            type="button"
            className="btn-secondary shrink-0 px-4 py-2 text-sm"
            onClick={async () => {
              await navigator.clipboard.writeText(state.link!);
              setCopied(true);
            }}
          >
            {copied ? "Copied ✓" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}

export function AddAdminForm() {
  const form = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useFormAction(addAdmin);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} onSubmit={onSubmit} className="mt-4 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label="Name" required maxLength={60} autoComplete="off" />
        <Field name="email" label="Email" type="email" required maxLength={254} autoComplete="off" />
      </div>
      <Field name="handle" label="Username (optional)" maxLength={30} autoComplete="off" autoCapitalize="none" hint="What they log in with. Leave blank to use the start of their email." />
      <button aria-disabled={pending} className="btn-dark">{pending ? "Adding…" : "Add admin"}</button>
      <div aria-live="polite">
        <InviteResult state={state} />
      </div>
    </form>
  );
}

export function AdminRowActions({ userId, name, waiting }: { userId: string; name: string; waiting: boolean }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<InviteState>(undefined);
  return (
    <div className="w-full space-y-2 sm:w-auto">
      <div className="flex flex-wrap gap-2 sm:justify-end">
        <button
          type="button"
          aria-disabled={pending}
          className="btn-secondary px-4 py-1.5 text-sm"
          onClick={() => !pending && start(async () => setResult(await resendSetupLink(userId)))}
        >
          {waiting ? "Resend link" : "Send password link"}
        </button>
        <button
          type="button"
          aria-disabled={pending}
          className="btn-secondary px-4 py-1.5 text-sm"
          onClick={() => {
            if (pending || !confirm(`Remove ${name}? They're logged out straight away and can't get back in.`)) return;
            start(async () => setResult(await removeAdmin(userId)));
          }}
        >
          Remove
        </button>
      </div>
      <div aria-live="polite">
        <InviteResult state={result?.ok && !result.message ? undefined : result} />
      </div>
    </div>
  );
}
