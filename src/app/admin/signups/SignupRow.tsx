"use client";

import { useTransition } from "react";
import { deleteSubscriber, setSubscribed } from "./actions";

type Row = { id: string; email: string; source: string | null; createdAt: string; unsubscribedAt: string | null };

const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function SignupRow({ row }: { row: Row }) {
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<unknown>) => !busy && start(async () => void (await fn()));
  const off = !!row.unsubscribedAt;
  return (
    <tr className={off ? "text-ink-soft" : ""} aria-busy={busy}>
      <td className="break-all py-3 pr-4 font-semibold">
        {row.email}
        {off && <span className="ml-2 whitespace-nowrap rounded-full bg-pop-300/60 px-2 py-0.5 text-xs font-semibold text-ink">Unsubscribed {date(row.unsubscribedAt!)}</span>}
      </td>
      <td className="whitespace-nowrap py-3 pr-4">{date(row.createdAt)}</td>
      <td className="hidden py-3 pr-4 text-ink-soft sm:table-cell">{row.source ?? "—"}</td>
      <td className="whitespace-nowrap py-3 text-right text-sm">
        <button type="button" aria-disabled={busy} onClick={() => run(() => setSubscribed(row.id, off))} className="font-semibold underline underline-offset-4 hover:text-teal-700">
          {off ? "Resubscribe" : "Unsubscribe"}
        </button>
        <button
          type="button"
          aria-disabled={busy}
          onClick={() => confirm(`Delete ${row.email} completely? Use this when someone asks for their data to be removed.`) && run(() => deleteSubscriber(row.id))}
          className="ml-4 text-ink-soft underline underline-offset-4 hover:text-ink"
          aria-label={`Delete ${row.email}`}
        >
          Delete
        </button>
      </td>
    </tr>
  );
}
