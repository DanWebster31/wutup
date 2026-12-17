import Image from "next/image";
import Link from "next/link";
import { WORDMARK_URL } from "@/lib/brand";
import { isExternal } from "@/lib/links";

type Props = { image: string; headline: string; subhead: string; buttonText: string; buttonLink: string };

/**
 * Admin → Homepage → Hero. Like the Fourthwall shop: the picture full width with nothing on top of it
 * (the art is busy, and words would cover the characters), then the headline and button under it.
 */
export function Hero({ image, headline, subhead, buttonText, buttonLink }: Props) {
  return (
    <section>
      {/* Phones show the whole picture; wider screens crop it to at most 80% of the window's height. */}
      <div className="relative aspect-[5/3] w-full bg-tile md:aspect-auto md:h-[min(60vw,80svh)]">
        <Image src={image} alt="" fill priority sizes="100vw" unoptimized={image.endsWith(".svg")} className="object-cover" />
      </div>
      <div className="container-page py-10 text-center sm:py-14">
        {/* The headline "WutUp?" is drawn with Dan's corporate lettering; any other headline is typed text. */}
        {isBrandName(headline) ? (
          <h1>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG; next/image adds nothing here */}
            <img src={WORDMARK_URL} alt={headline} width={2120} height={714} className="mx-auto -my-3 h-16 w-auto sm:h-20" />
          </h1>
        ) : (
          <h1 className="text-4xl sm:text-5xl">{headline}</h1>
        )}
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

/** "WutUp?", "wutup", "Wut Up?"… */
function isBrandName(text: string) {
  return /^wut\s*up\??$/i.test(text.trim());
}
