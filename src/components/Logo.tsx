import { LOGO_URL, LOGO_WIDE_URL } from "@/lib/brand";

/**
 * Dan's logo (always with the question mark). `wide` = hand beside the word, for the header;
 * `stacked` = the main logo, hand above the word. Size it with a height class (h-9, h-24…).
 * Pass `decorative` when the text next to it already says WutUp? (or a parent link has a label).
 */
export function Logo({ variant = "wide", className = "h-9", decorative = false }: { variant?: "wide" | "stacked"; className?: string; decorative?: boolean }) {
  const wide = variant === "wide";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small SVG; next/image adds nothing here
    <img
      src={wide ? LOGO_WIDE_URL : LOGO_URL}
      alt={decorative ? "" : "WutUp?"}
      width={wide ? 672 : 1854}
      height={wide ? 170 : 1352}
      className={`w-auto ${className}`}
    />
  );
}
