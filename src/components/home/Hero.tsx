import Image from "next/image";
import Link from "next/link";
import { isExternal } from "@/lib/links";

type Props = { image: string; headline: string; subhead: string; buttonText: string; buttonLink: string };

/**
 * Admin → Homepage → Hero. Like the Fourthwall shop: the picture full width with nothing on top of it
 * (the art is busy, and words would cover the characters), then the headline and button under it.
 */
export function Hero({ image, headline, subhead, buttonText, buttonLink }: Props) {
  return (
    <section>
      {/* Phones show the whole picture; wider screens show it at most 70% of the window's height, cropping from the top so the characters' feet stay in. */}
      <div className="relative aspect-[5/3] w-full bg-tile md:aspect-auto md:h-[min(60vw,70svh)]">
        <Image src={image} alt="" fill priority sizes="100vw" unoptimized={image.endsWith(".svg")} className="object-cover object-bottom" />
      </div>
      <div className="container-page py-10 text-center sm:py-14">
        <h1 className="text-[1.55rem] sm:text-5xl">{headline}</h1>
        {subhead && <p className="mx-auto mt-3 max-w-xl text-xl text-ink-soft sm:text-2xl">{subhead}</p>}
        <Link
          href={buttonLink}
          {...(isExternal(buttonLink) ? { target: "_blank", rel: "noopener" } : {})}
          className="btn-primary mt-6 px-8"
        >
          {buttonText}
        </Link>
      </div>
    </section>
  );
}

