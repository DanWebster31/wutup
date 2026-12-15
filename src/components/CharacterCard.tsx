import Image from "next/image";
import Link from "next/link";
import { SpeechBubble } from "./SpeechBubble";

type Props = { name: string; slug: string; image: string | null; index?: number };

// Soft backgrounds the cards cycle through (ink text and art sit on them).
const TINTS = ["bg-teal-50", "bg-pop-300/40", "bg-paper", "bg-teal-100"];

export function CharacterCard({ name, slug, image, index = 0 }: Props) {
  return (
    <Link href={`/characters/${slug}`} className="group block">
      <div className={`relative aspect-[4/5] overflow-hidden rounded-4xl ${TINTS[index % TINTS.length]}`}>
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 60vw"
            unoptimized={image.endsWith(".svg")}
            className="object-contain p-6 transition duration-300 group-hover:-rotate-3 group-hover:scale-105"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 grid place-items-center font-display text-7xl font-bold text-ink/20">
            {name.replace(/^the\s+/i, "")[0]}
          </span>
        )}
        <SpeechBubble className="absolute left-4 top-4 text-sm opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100" />
      </div>
      <h3 className="mt-3 font-display text-xl font-semibold group-hover:text-teal-700">{name}</h3>
    </Link>
  );
}
