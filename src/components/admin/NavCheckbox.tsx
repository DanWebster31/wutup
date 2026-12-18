"use client";

import { useState, useTransition } from "react";
import { setShowInNav } from "@/app/admin/pages/actions";
import type { FormState } from "@/lib/formState";

/** "Show in nav" for one page, saved as soon as it's ticked. The page itself works either way. */
export function NavCheckbox({ slug, defaultChecked, label = "Show in nav" }: { slug: string; defaultChecked: boolean; label?: string }) {
  const [on, setOn] = useState(defaultChecked);
  const [state, setState] = useState<FormState>(undefined);
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <label className="flex cursor-pointer items-center gap-2 font-semibold">
        <input
          type="checkbox"
          checked={on}
          onChange={(e) => {
            const next = e.target.checked;
            setOn(next);
            startTransition(async () => {
              const result = await setShowInNav(slug, next);
              if (result?.error) setOn(!next);
              setState(result);
            });
          }}
          className="h-5 w-5 accent-teal-700"
        />
        {label}
      </label>
      <span aria-live="polite" className="text-sm text-ink-soft">
        {pending ? "Saving…" : state?.error ? <span role="alert">{state.error}</span> : state?.message}
      </span>
    </div>
  );
}
