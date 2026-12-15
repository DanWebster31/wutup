"use client";

import { useState } from "react";

/** An on/off switch that submits `name=on` when on, like a checkbox. */
export function Toggle({ name, label, defaultChecked, onChange }: { name: string; label: string; defaultChecked: boolean; onChange?: (on: boolean) => void }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        role="switch"
        name={name}
        checked={on}
        onChange={(e) => {
          setOn(e.target.checked);
          onChange?.(e.target.checked);
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-ink/20 transition peer-checked:bg-teal-700 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-700 peer-focus-visible:ring-offset-2 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"
      />
      <span className="font-semibold">{label}</span>
    </label>
  );
}
