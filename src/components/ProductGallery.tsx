"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { useProductColor } from "./ProductColor";
import { ProductZoom } from "./ProductZoom";
import type { FwImage } from "@/lib/fourthwall-types";

/**
 * Phones: one photo at a time, swipe sideways (CSS scroll-snap, no JS).
 * Desktop: photos stacked down the left while the details stay in view on the right.
 * Shows the chosen colour's own photos when Fourthwall has them, else the product's.
 * Zoom: with a mouse, hovering magnifies the spot under the pointer; clicking or tapping a photo opens
 * ProductZoom (full screen, zoom in and look around, swipe between photos).
 */
export function ProductGallery({ images: all, byColor, name }: { images: FwImage[]; byColor: Record<string, FwImage[]>; name: string }) {
  const { color } = useProductColor();
  const images = (color && byColor[color]) || all;
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  if (!images.length) return <div className="aspect-square bg-tile" />;
  const alt = (i: number) => `${name}${color && byColor[color] ? `, ${color}` : ""}${i ? `, photo ${i + 1}` : ""}`;
  return (
    <div>
      {/* Keyed by colour so phones start again at the first photo after a colour change. */}
      <ul
        key={color}
        aria-label={`${name} photos`}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:grid-cols-2 md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {images.map((img, i) => (
          <li
            key={img.id}
            className={`relative aspect-square ${images.length === 1 ? "w-full" : "w-[88%]"} shrink-0 snap-center overflow-hidden bg-tile md:w-auto ${
              i === 0 || images.length === 2 ? "md:col-span-2" : ""
            }`}
          >
            <HoverZoom image={img} alt={alt(i)} priority={i === 0} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <p className="mt-2 text-center text-sm text-ink-faint md:hidden" aria-hidden>
          Swipe for more ({images.length} photos) · tap to zoom
        </p>
      )}
      <ProductZoom images={images} open={open} onClose={close} alt={alt} />
    </div>
  );
}

/** One gallery photo: a button that opens the full-screen viewer; with a mouse, hovering magnifies 2×. */
function HoverZoom({ image, alt, priority, onOpen }: { image: FwImage; alt: string; priority: boolean; onOpen: () => void }) {
  const [hover, setHover] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const svg = image.url.endsWith(".svg");
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Zoom in: ${alt}`}
      className="absolute inset-0 cursor-zoom-in overflow-hidden"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
    >
      <Image src={image.url} alt={alt} fill priority={priority} sizes="(min-width: 768px) 55vw, 88vw" unoptimized={svg} className="object-cover" />
      {/* A sharper copy, loaded on first hover, magnified under the pointer. */}
      {hover && (
        <span className="absolute inset-0 bg-tile" style={{ transform: "scale(2)", transformOrigin: origin }} aria-hidden>
          <Image src={image.url} alt="" fill sizes="110vw" unoptimized={svg} className="object-cover" />
        </span>
      )}
    </button>
  );
}
