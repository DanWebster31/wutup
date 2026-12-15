"use client";

import { useTransition } from "react";
import type { LookbookPhoto } from "@prisma/client";
import { useFormAction } from "@/components/useFormAction";
import { deleteLookbookPhoto, moveLookbookPhoto, saveLookbookPhoto } from "./actions";

export type ProductOption = { slug: string; name: string };

export function PhotoRow({ photo, products, index, count }: { photo: LookbookPhoto; products: ProductOption[]; index: number; count: number }) {
  const { state, pending, onSubmit } = useFormAction(saveLookbookPhoto);
  const [busy, start] = useTransition();
  const label = photo.caption || `photo ${index + 1}`;
  const run = (fn: () => Promise<unknown>) => !busy && start(async () => void (await fn()));
  const btn = "grid h-9 min-w-9 place-items-center rounded-full border-2 border-ink/10 px-2 text-sm hover:border-ink disabled:opacity-30 disabled:hover:border-ink/10";
  // A product picked earlier that Fourthwall no longer lists still shows, so saving doesn't silently drop it.
  const missing = photo.productSlug && !products.some((p) => p.slug === photo.productSlug);

  return (
    <li className="grid gap-4 p-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto]" aria-busy={busy}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.image} alt="" className="aspect-square w-32 rounded-2xl bg-paper object-cover" />
      <form onSubmit={onSubmit} className="space-y-3">
        <input type="hidden" name="id" value={photo.id} />
        <div>
          <label htmlFor={`cap-${photo.id}`} className="label">Caption</label>
          <input id={`cap-${photo.id}`} name="caption" defaultValue={photo.caption} maxLength={200} className="input" placeholder="Also describes the photo for screen readers" />
        </div>
        <div>
          <label htmlFor={`prod-${photo.id}`} className="label">“Shop this look” product</label>
          <select id={`prod-${photo.id}`} name="productSlug" defaultValue={photo.productSlug ?? ""} className="input">
            <option value="">None</option>
            {missing && <option value={photo.productSlug!}>{photo.productSlug} (not in Fourthwall)</option>}
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button aria-disabled={pending} className="btn-secondary px-4 py-2 text-sm">{pending ? "Saving…" : "Save"}</button>
          <p aria-live="polite" className="text-sm">
            {state?.error ? <span role="alert" className="rounded-2xl bg-pop-300/40 px-3 py-1">{state.error}</span> : state?.message}
          </p>
        </div>
      </form>
      <div className="flex flex-row flex-wrap items-start gap-2 sm:flex-col">
        <button type="button" className={btn} disabled={index === 0} aria-disabled={busy} onClick={() => run(() => moveLookbookPhoto(photo.id, "top"))} aria-label={`Move ${label} to the top`}>⤒</button>
        <button type="button" className={btn} disabled={index === 0} aria-disabled={busy} onClick={() => run(() => moveLookbookPhoto(photo.id, "up"))} aria-label={`Move ${label} up`}>↑</button>
        <button type="button" className={btn} disabled={index === count - 1} aria-disabled={busy} onClick={() => run(() => moveLookbookPhoto(photo.id, "down"))} aria-label={`Move ${label} down`}>↓</button>
        <button
          type="button"
          className={`${btn} text-ink-soft`}
          aria-disabled={busy}
          onClick={() => confirm(`Delete ${label}? This can't be undone.`) && run(() => deleteLookbookPhoto(photo.id))}
          aria-label={`Delete ${label}`}
        >
          🗑
        </button>
      </div>
    </li>
  );
}
