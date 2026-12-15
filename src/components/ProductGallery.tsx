import Image from "next/image";
import type { FwImage } from "@/lib/fourthwall-types";

/**
 * Phones: one photo at a time, swipe sideways (CSS scroll-snap, no JS).
 * Desktop: photos stacked down the left while the details stay in view on the right.
 */
export function ProductGallery({ images, name }: { images: FwImage[]; name: string }) {
  if (!images.length) return <div className="aspect-square rounded-3xl bg-paper" />;
  return (
    <div>
      <ul
        aria-label={`${name} photos`}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:grid-cols-2 md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {images.map((img, i) => (
          <li
            key={img.id}
            className={`relative aspect-square ${images.length === 1 ? "w-full" : "w-[88%]"} shrink-0 snap-center overflow-hidden rounded-3xl bg-paper md:w-auto ${
              i === 0 || images.length === 2 ? "md:col-span-2" : ""
            }`}
          >
            <Image
              src={img.url}
              alt={i === 0 ? name : `${name}, photo ${i + 1}`}
              fill
              priority={i === 0}
              sizes="(min-width: 768px) 55vw, 88vw"
              unoptimized={img.url.endsWith(".svg")}
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <p className="mt-2 text-center text-sm text-ink-faint md:hidden" aria-hidden>
          Swipe for more ({images.length} photos)
        </p>
      )}
    </div>
  );
}
