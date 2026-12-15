import Image from "next/image";
import Link from "next/link";
import { isExternal } from "@/lib/links";
import { SpeechBubble } from "../SpeechBubble";

type Props = { image: string | null; headline: string; subhead: string; buttonText: string; buttonLink: string };

function Button({ text, href, light }: { text: string; href: string; light?: boolean }) {
  return (
    <Link
      href={href}
      {...(isExternal(href) ? { target: "_blank", rel: "noopener" } : {})}
      className={`${light ? "btn bg-white text-ink hover:bg-teal-50" : "btn-primary"} px-8 py-4 text-lg`}
    >
      {text}
    </Link>
  );
}

/** Admin → Homepage → Hero. With a photo: full-bleed lookbook shot, words bottom-left. Without: big type. */
export function Hero({ image, headline, subhead, buttonText, buttonLink }: Props) {
  if (image) {
    return (
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-ink text-white sm:min-h-[85svh]">
        <Image src={image} alt="" fill priority sizes="100vw" unoptimized={image.endsWith(".svg")} className="-z-10 object-cover" />
        {/* Darkens the bottom so white words stay readable on any photo. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/45 to-black/5" />
        <div className="container-page pb-12 pt-32 sm:pb-16">
          <h1 className="max-w-3xl text-5xl leading-[0.95] [text-shadow:0_2px_24px_rgb(0_0_0/0.35)] sm:text-7xl lg:text-8xl">{headline}</h1>
          {subhead && <p className="mt-4 max-w-xl text-lg text-white/90 sm:text-xl">{subhead}</p>}
          <div className="mt-8">
            <Button text={buttonText} href={buttonLink} light />
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="container-page flex min-h-[70svh] flex-col justify-center py-16">
      <SpeechBubble className="mb-8 self-start text-2xl">👋</SpeechBubble>
      <h1 className="max-w-4xl text-6xl leading-[0.95] sm:text-8xl lg:text-9xl">{headline}</h1>
      {subhead && <p className="mt-5 max-w-xl text-xl text-ink-soft">{subhead}</p>}
      <div className="mt-8">
        <Button text={buttonText} href={buttonLink} />
      </div>
    </section>
  );
}
