"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { PHOTO_ACCEPT, preparePhoto, type PreparedPhoto } from "@/lib/images";

export type ImageFieldHandle = {
  /** Puts the prepared photo (and the remove flag) into the form data before it's sent. */
  addTo: (formData: FormData) => void;
  /** Forget the picked photo (after a save). */
  reset: () => void;
};

type Props = {
  name: string;
  label: string;
  current: string | null;
  hint?: string;
  /** Keep transparent backgrounds (character art). */
  transparent?: boolean;
  maxSize?: number;
  /** JPEG quality 0–1 (default 0.85). Higher for big pictures with line art, like the hero. */
  quality?: number;
  aspect?: string;
};

/**
 * Pick a photo → it's resized and converted on the device (fast uploads, iPhone HEIC, rotation),
 * previewed, then sent with the form as `name`. Ticking "Remove" sends `remove<Name>=on`.
 */
export const ImageField = forwardRef<ImageFieldHandle, Props>(function ImageField(
  { name, label, current, hint, transparent = false, maxSize = 2400, quality, aspect = "aspect-[16/9]" },
  ref,
) {
  const [picked, setPicked] = useState<PreparedPhoto | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const removeName = `remove${name[0]!.toUpperCase()}${name.slice(1)}`;

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  useImperativeHandle(ref, () => ({
    addTo(formData) {
      formData.delete(name);
      if (picked) {
        formData.set(name, picked.file);
        formData.set(`${name}Width`, String(picked.width));
        formData.set(`${name}Height`, String(picked.height));
      }
      if (remove && !picked) formData.set(removeName, "on");
    },
    reset() {
      setPicked(null);
      setPreview(null);
      setRemove(false);
      if (input.current) input.current.value = "";
    },
  }));

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;
    setBusy(true);
    try {
      const photo = await preparePhoto(file, { maxSize, quality, transparent });
      setPicked(photo);
      setPreview(URL.createObjectURL(photo.file));
      setRemove(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That photo didn't work.");
      e.target.value = "";
    } finally {
      setBusy(false);
    }
  }

  const shown = preview ?? (remove ? null : current);
  return (
    <div>
      <p className="label">{label}</p>
      <div className={`relative ${aspect} overflow-hidden rounded-3xl border-2 border-dashed border-ink/15 bg-paper`}>
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className={`h-full w-full ${transparent ? "object-contain" : "object-cover"}`} />
        ) : (
          <p className="absolute inset-0 grid place-items-center text-sm text-ink-faint">No image</p>
        )}
        {busy && <p className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-semibold">Getting it ready…</p>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="btn-secondary cursor-pointer px-4 py-2 text-sm">
          {shown ? "Change image" : "Upload image"}
          {/* No name: the prepared photo is added by addTo(). */}
          <input ref={input} type="file" accept={PHOTO_ACCEPT} onChange={onChange} className="sr-only" />
        </label>
        {picked && (
          <button type="button" onClick={() => { setPicked(null); setPreview(null); if (input.current) input.current.value = ""; }} className="text-sm underline underline-offset-4">
            Undo
          </button>
        )}
        {current && !picked && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remove} onChange={(e) => setRemove(e.target.checked)} className="h-4 w-4" />
            Remove it
          </label>
        )}
      </div>
      {hint && <p className="mt-2 text-sm text-ink-soft">{hint}</p>}
      {error && <p role="alert" className="mt-2 rounded-2xl bg-pop-300/40 px-4 py-2 text-sm">{error}</p>}
    </div>
  );
});
