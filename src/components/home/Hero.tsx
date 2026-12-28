import Image from "next/image";
import Link from "next/link";
import { HeroScenes } from "./HeroScenes";
import { isExternal } from "@/lib/links";

type Props = { scenes: boolean; image: string; headline: string; subhead: string; buttonText: string; buttonLink: string };

/**
 * Admin → Homepage → Hero: the characters with changing scenes, or one picture. Like the Fourthwall shop: the picture full width with nothing on top of it
 * (the art is busy, and words would cover the characters), then the headline and button under it.
 */
export function Hero({ scenes, image, headline, subhead, buttonText, buttonLink }: Props) {
  return (
    <section>
      {/* Full width at the photo's own shape, so the sides are never cropped and the height scales with
          the width. On big screens it stops at 800px tall: the photo sits on the bottom and the extra
          comes off the top, keeping the characters' feet in. (width/height are only a placeholder shape
          until the photo loads; the browser then uses the photo's real proportions.) */}
      <div className="flex max-h-[800px] items-end overflow-hidden bg-tile">
        {scenes ? (
          <HeroScenes />
        ) : (
          <Image
            src={image}
            alt=""
            width={2400}
            height={1058}
            priority
            sizes="100vw"
            // Line art shows compression badly: well above the default 75.
            quality={92}
            unoptimized={image.endsWith(".svg")}
            className="block h-auto w-full shrink-0"
          />
        )}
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

