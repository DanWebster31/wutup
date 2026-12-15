import Image from "next/image";
import Link from "next/link";
import { isExternal } from "@/lib/links";
import { Logo } from "../Logo";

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
    <section className="container-page grid min-h-[70svh] items-center gap-8 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-12 md:py-16">
      {/* The main logo, big. Decorative: the headline below is the page's heading. */}
      <div className="flex justify-center md:order-2 md:justify-end">
        <Logo variant="stacked" decorative className="h-40 sm:h-56 md:h-auto md:w-full md:max-w-md" />
      </div>
      <div>
        <h1 className="max-w-3xl text-6xl leading-[0.95] sm:text-7xl lg:text-8xl">{headline}</h1>
        {subhead && <p className="mt-5 max-w-xl text-xl text-ink-soft">{subhead}</p>}
        <div className="mt-8">
          <Button text={buttonText} href={buttonLink} />
        </div>
      </div>
    </section>
  );
}
