import Image from "next/image";

/**
 * The pug's arm, waving over `characters-base.png` (which has no arm). It swings from the bottom edge
 * of the picture, where the drawing stops, so a short piece is drawn on below that edge: it's cut off
 * by the hero until the arm tilts, and then fills what would be a gap. Timing: `hero-wave` in
 * globals.css. The numbers are positions in the 2738×1207 picture.
 */
export function PugArm() {
  return (
    <div className="hero-wave pointer-events-none absolute inset-0" style={{ transformOrigin: `${(2120 / 2738) * 100}% 100%` }}>
      <svg viewBox="0 0 2738 1207" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <path d="M2074 1204L2108 1265H2182L2165 1204Z" fill="#d73f78" />
        <path d="M2075.5 1204L2109.5 1265M2164 1204L2185 1265" stroke="#000" strokeWidth="7.5" />
      </svg>
      <Image src="/home/scenes/pug-arm.png" alt="" width={2738} height={1207} sizes="100vw" quality={92} priority className="absolute inset-0 h-full w-full" />
    </div>
  );
}
