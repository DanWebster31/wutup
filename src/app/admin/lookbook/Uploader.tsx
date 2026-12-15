"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PHOTO_ACCEPT, preparePhoto } from "@/lib/images";
import { addLookbookPhoto } from "./actions";

/** Pick several photos: each is resized on the device, then uploaded one at a time (so a big batch never hits the size limit). */
export function Uploader() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    if (!files.length || progress) return;
    setErrors([]);
    setMessage("");
    const failed: string[] = [];
    let added = 0;
    // Reverse, so the batch keeps its picked order once each new photo lands on top.
    for (const [n, file] of [...files].reverse().entries()) {
      setProgress({ done: n, total: files.length });
      try {
        const photo = await preparePhoto(file, { maxSize: 2400, quality: 0.85 });
        const fd = new FormData();
        fd.set("photo", photo.file);
        fd.set("width", String(photo.width));
        fd.set("height", String(photo.height));
        const result = await addLookbookPhoto(fd);
        if (result?.error) failed.push(`${file.name}: ${result.error}`);
        else added++;
      } catch (err) {
        failed.push(err instanceof Error ? err.message : `${file.name} didn't upload.`);
      }
    }
    setProgress(null);
    setErrors(failed);
    setMessage(added ? `Added ${added} photo${added === 1 ? "" : "s"} ✓ Add captions below.` : "");
    if (input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <div className="rounded-3xl border-2 border-dashed border-ink/20 bg-paper p-6 text-center">
      <label className={`btn-dark cursor-pointer ${progress ? "pointer-events-none opacity-60" : ""}`}>
        {progress ? `Uploading ${progress.done + 1} of ${progress.total}…` : "＋ Add photos"}
        <input ref={input} type="file" accept={PHOTO_ACCEPT} multiple className="sr-only" onChange={onChange} disabled={!!progress} />
      </label>
      <p className="mt-3 text-sm text-ink-soft">Pick as many as you like. They&apos;re resized on your device first, so phone photos upload fast.</p>
      <div aria-live="polite" className="mt-3 space-y-1 text-sm">
        {message && <p>{message}</p>}
        {errors.map((e) => (
          <p key={e} role="alert" className="rounded-2xl bg-pop-300/40 px-3 py-1.5">{e}</p>
        ))}
      </div>
    </div>
  );
}
