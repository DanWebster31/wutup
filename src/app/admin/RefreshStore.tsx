"use client";

import { useFormAction } from "@/components/useFormAction";
import { refreshStore } from "./actions";

/** The Refresh store button on Admin → Overview. */
export function RefreshStore() {
  const { state, pending, onSubmit } = useFormAction(refreshStore);
  return (
    <form onSubmit={onSubmit} className="mt-4 flex flex-wrap items-center gap-4">
      <button aria-disabled={pending} className="btn-dark">{pending ? "Refreshing…" : "Refresh store"}</button>
      <p aria-live="polite" className="text-sm">
        {pending ? "" : state?.error ? <span role="alert" className="rounded-2xl bg-pop-300/40 px-3 py-1.5">{state.error}</span> : state?.ok ? state.message : ""}
      </p>
    </form>
  );
}
