"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useModal } from "./useModal";
import type { FwImage } from "@/lib/fourthwall-types";

const ZOOM = 2.5;

/**
 * Full-screen photo viewer for the product gallery. Click or tap a photo to zoom in on that spot, then
 * move the mouse (or drag a finger) to look around; click/tap again to zoom out. Swipe, the arrows or the
 * ← → keys go between photos. Escape, the ✕ or the browser's back-to-page focus rules come from useModal.
 * Always mounted (like the bag drawer) so useModal's close-on-navigation runs only on real navigation.
 */
export function ProductZoom({
  images,
  open,
  onClose,
  alt,
}: {
  images: FwImage[];
  /** Index of the photo to show, or null when closed. */
  open: number | null;
  onClose: () => void;
  alt: (i: number) => string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const start = useRef<{ x: number; y: number } | null>(null);
  const close = useCallback(() => onClose(), [onClose]);
  useModal(open !== null, close, panel);

  useEffect(() => {
    if (open === null) return;
    setIndex(open);
    setZoomed(false);
  }, [open]);

  const count = images.length;
  const go = useCallback(
    (step: number) => {
      setIndex((i) => (i + step + count) % count);
      setZoomed(false);
    },
    [count],
  );

  useEffect(() => {
    if (open === null || count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, count, go]);

  if (open === null || !images[index]) return null;

  const spot = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
    return `${x}% ${y}%`;
  };

  return createPortal(
    <div ref={panel} role="dialog" aria-modal="true" aria-label={`${alt(0)}: photos`} className="fixed inset-0 z-[60] flex flex-col bg-white">
      <div className="flex items-center justify-between px-4 py-2 sm:px-6">
        <p className="text-sm text-ink-soft" aria-live="polite">
          {count > 1 ? `${index + 1} / ${count}` : ""}
          <span className="ml-3 hidden sm:inline">{zoomed ? "Move to look around · click to zoom out" : "Click to zoom in"}</span>
          <span className="ml-3 sm:hidden">{zoomed ? "Drag to look around · tap to zoom out" : "Tap to zoom in"}</span>
        </p>
        <button
          type="button"
          data-autofocus
          onClick={close}
          aria-label="Close photos"
          className="grid h-11 w-11 place-items-center rounded-full text-2xl hover:bg-paper"
        >
          ✕
        </button>
      </div>

      <div
        className={`relative flex-1 select-none overflow-hidden bg-tile ${zoomed ? "cursor-zoom-out touch-none" : "cursor-zoom-in"}`}
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          // Mouse: follow the pointer while zoomed. Touch: follow the finger while it's down.
          if (zoomed && (e.pointerType === "mouse" || start.current)) setOrigin(spot(e));
        }}
        onPointerUp={(e) => {
          const from = start.current;
          start.current = null;
          if (!from) return;
          const dx = e.clientX - from.x;
          const dy = e.clientY - from.y;
          if (!zoomed && count > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
          if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
            if (!zoomed) setOrigin(spot(e));
            setZoomed((z) => !z);
          }
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <div
          className="absolute inset-0 transition-transform duration-200 motion-reduce:transition-none"
          style={{ transform: `scale(${zoomed ? ZOOM : 1})`, transformOrigin: origin }}
        >
          <Image
            key={images[index].id}
            src={images[index].url}
            alt={alt(index)}
            fill
            sizes="100vw"
            quality={90}
            unoptimized={images[index].url.endsWith(".svg")}
            draggable={false}
            className="object-contain"
          />
        </div>

        {count > 1 && !zoomed && (
          <>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl shadow hover:bg-white"
            >
              ‹
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl shadow hover:bg-white"
            >
              ›
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
