/**
 * Placeholder wordmark until Dan's logo files are in public/brand: a teal hand + "WutUp?".
 * Swap the inside for <img src={LOGO_URL}> (or the inlined SVG) once logo.svg exists.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-display text-2xl font-bold tracking-tight ${className}`}>
      <span aria-hidden className="inline-block origin-bottom-right text-teal-500">👋</span>
      <span>
        WutUp<span className="text-teal-700">?</span>
      </span>
    </span>
  );
}
