/** Labelled text box for admin forms. `multiline` makes a textarea. */
export function Field({
  label,
  hint,
  multiline,
  rows = 5,
  ...input
}: { label: string; hint?: string; multiline?: boolean; rows?: number } & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = `f-${input.name}`;
  const described = hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {multiline ? (
        <textarea id={id} rows={rows} className="input" aria-describedby={described} {...(input as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input id={id} className="input" aria-describedby={described} {...(input as React.InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {hint && <p id={described} className="mt-1 text-sm text-ink-soft">{hint}</p>}
    </div>
  );
}

/** Save bar that stays at the bottom of long forms. */
export function SaveBar({ pending, label, state, children }: { pending: boolean; label: string; state?: { error?: string; ok?: boolean; message?: string }; children?: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-ink/10 bg-white/95 px-4 py-4 backdrop-blur">
      <button aria-disabled={pending} className="btn-dark">{pending ? "Saving…" : label}</button>
      <p aria-live="polite" className="text-sm">
        {state?.error ? <span role="alert" className="rounded-2xl bg-pop-300/40 px-3 py-1.5">{state.error}</span> : state?.ok ? state.message : ""}
      </p>
      {children && <div className="ml-auto">{children}</div>}
    </div>
  );
}
