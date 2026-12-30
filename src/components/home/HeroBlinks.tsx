/**
 * Eyelids over `characters-base.png`: each eye is an upper lid (with the black lash line) and a lower lid
 * that meet for a moment, clipped to the inside of the drawn outline. Between blinks they sit outside
 * the clip, so the artwork shows untouched. The giraffe wears sunglasses, so it has none.
 *
 * The shapes were traced on enlarged crops of the artwork: `at` is the crop's top left corner in the
 * full 2738×1207 picture and `scale` is picture pixels per crop pixel. If characters-base.png is redrawn,
 * trace these again. Timing: `hero-blink` in globals.css.
 */
type Eye = {
  /** Inside of the eye, out to the middle of its black outline. */
  shape: string;
  /** Where the lids meet, left to right: start point, curve control point, end point. */
  line: [number, number, number, number, number, number];
};
type Blinker = { id: string; at: [number, number]; scale: number; color: string; lash: number; every: number; delay: number; eyes: Eye[] };

const PUG = { scale: 0.18, color: "#d73f78", lash: 46, every: 5.3, delay: 1.5 };

const BLINKERS: Blinker[] = [
  {
    id: "bird", at: [240, 360], scale: 0.2, color: "#dfbc83", lash: 42, every: 6.7, delay: 1.5,
    eyes: [
      { shape: "M185 330C190 250 250 175 355 172C400 190 430 260 430 330C430 400 380 545 295 545C230 540 215 490 195 465C160 440 168 380 185 330Z", line: [150, 420, 300, 500, 445, 400] },
      { shape: "M468 390C465 290 510 222 590 218C645 218 662 260 660 320C660 390 625 440 600 460C570 480 540 478 530 474C490 465 468 430 468 390Z", line: [450, 385, 560, 470, 680, 370] },
    ],
  },
  {
    id: "bear", at: [1700, 575], scale: 0.12, color: "#b9cd74", lash: 24, every: 4.6, delay: 0.5,
    eyes: [
      { shape: "M302 345C305 305 330 290 365 290C405 290 430 315 430 345C428 385 400 408 368 408C330 408 302 385 302 345Z", line: [290, 345, 365, 395, 445, 345] },
      { shape: "M588 335C590 295 620 278 652 278C695 278 717 300 717 340C717 375 700 395 680 395L635 395C605 395 588 370 588 335Z", line: [575, 335, 652, 385, 730, 335] },
    ],
  },
  {
    ...PUG, id: "pug-left", at: [2150, 810],
    eyes: [{ shape: "M248 430C250 330 330 240 430 232C560 230 700 340 752 490C680 590 520 625 380 628C300 620 250 520 248 430Z", line: [215, 445, 480, 600, 785, 500] }],
  },
  {
    ...PUG, id: "pug-right", at: [2420, 810],
    eyes: [{ shape: "M225 425C300 340 400 285 500 285C590 290 655 380 662 460C665 560 620 620 540 622C400 615 270 560 225 425Z", line: [195, 420, 430, 590, 695, 470] }],
  },
];

/** Far enough to clear the tallest eye (in crop pixels). */
const REACH = 500;

export function HeroBlinks() {
  return (
    <svg viewBox="0 0 2738 1207" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      {BLINKERS.map(({ id, at, scale, color, lash, every, delay, eyes }) => (
        <g key={id} transform={`translate(${at[0]} ${at[1]}) scale(${scale})`}>
          {eyes.map(({ shape, line: [x1, y1, cx, cy, x2, y2] }, i) => {
            const clip = `blink-${id}-${i}`;
            const meet = `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
            const timing = { animationDuration: `${every}s`, animationDelay: `${delay}s` };
            return (
              <g key={clip} clipPath={`url(#${clip})`}>
                <clipPath id={clip}><path d={shape} /></clipPath>
                <path d={`${meet}V${y2 + REACH}H${x1}Z`} fill={color} className="hero-lid-lower" style={timing} />
                <g className="hero-lid-upper" style={timing}>
                  <path d={`${meet}V${y2 - REACH}H${x1}Z`} fill={color} />
                  <path d={meet} fill="none" stroke="#000" strokeWidth={lash} />
                </g>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
