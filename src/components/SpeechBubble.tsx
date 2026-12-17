/**
 * The brand's hand-lettered "WutUp?" speech bubble, as a sticker-ish label. Placeholder lettering
 * (the heading font, slightly tilted) until Dan's hand-lettered art is in public/brand.
 */
export function SpeechBubble({ children = "WutUp?", className = "", tail = "left" }: { children?: React.ReactNode; className?: string; tail?: "left" | "right" }) {
  return (
    <span className={`relative inline-block -rotate-3 ${className}`}>
      <span className="relative z-10 inline-block rounded-[999px] border-[3px] border-ink bg-white px-4 py-1.5 font-display font-bold leading-none text-ink">
        {children}
      </span>
      <svg
        viewBox="0 0 24 20"
        aria-hidden
        className={`absolute -bottom-[14px] z-20 h-5 w-6 ${tail === "left" ? "left-5" : "right-5 -scale-x-100"}`}
      >
        <path d="M2 0 L4 18 L18 0" fill="#fff" stroke="#1a1a1a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M3 0 L17 0" stroke="#fff" strokeWidth="4" />
      </svg>
    </span>
  );
}
