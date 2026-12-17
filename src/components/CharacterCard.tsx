import Image from "next/image";
import Link from "next/link";

type Props = { name: string; slug: string; image: string | null };

// Like the product tiles (and the Fourthwall shop): square on light gray, name centred.
// No extra speech bubble here: the art itself says WutUp? (brand rule).
export function CharacterCard({ name, slug, image }: Props) {
  return (
    <Link href={`/characters/${slug}`} className="group block text-center">
      <div className="relative aspect-square overflow-hidden bg-tile">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 60vw"
            unoptimized={image.endsWith(".svg")}
            className="object-contain p-6 transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 grid place-items-center font-display text-7xl font-semibold text-ink/20">
            {name.replace(/^the\s+/i, "")[0]}
          </span>
        )}
      </div>
      <h3 className="mt-3 font-sans text-base font-normal tracking-normal group-hover:underline group-hover:underline-offset-4">{name}</h3>
    </Link>
  );
}
