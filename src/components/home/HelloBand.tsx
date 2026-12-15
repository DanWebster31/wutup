import { SpeechBubble } from "../SpeechBubble";

/** A playful divider between sections: the brand's one question, over and over. */
export function HelloBand() {
  const words = Array.from({ length: 12 }, (_, i) => i);
  return (
    <div aria-hidden className="overflow-hidden border-y-2 border-ink bg-teal-300 pb-8 pt-5">
      <div className="flex w-max gap-8 motion-safe:animate-[marquee_30s_linear_infinite]">
        {[...words, ...words].map((i) => (
          <SpeechBubble key={i} className={i % 2 ? "rotate-3 text-lg" : "text-lg"} tail={i % 2 ? "right" : "left"} />
        ))}
      </div>
    </div>
  );
}
