import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCollectionProducts } from "@/lib/fourthwall";
import { paragraphs, publishedCharacters } from "@/lib/characters";
import { ProductGrid } from "@/components/ProductCard";
import { CharacterCard } from "@/components/CharacterCard";

export const revalidate = 3600;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return (await publishedCharacters()).map((c) => ({ slug: c.slug }));
}

const getCharacter = (slug: string) => db.character.findFirst({ where: { slug, published: true } });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCharacter(params.slug);
  if (!c) return {};
  const description = paragraphs(c.description)[0]?.slice(0, 160) || `${c.name} from WutUp?, and everything they're on.`;
  return { title: c.name, description, alternates: { canonical: `/characters/${c.slug}` }, openGraph: { title: `${c.name} · WutUp?`, description } };
}

export default async function CharacterPage({ params }: Props) {
  const character = await getCharacter(params.slug);
  if (!character) notFound();
  const [products, everyone] = await Promise.all([
    character.collection
      ? getCollectionProducts(character.collection).catch((err) => {
          console.error("[character] products:", err instanceof Error ? err.message : err);
          return [];
        })
      : [],
    publishedCharacters(),
  ]);
  const others = everyone.filter((c) => c.id !== character.id);

  return (
    <>
      <section className="container-page grid items-center gap-8 py-10 sm:py-14 md:grid-cols-2 md:gap-14">
        <div className="relative aspect-[4/5] overflow-hidden rounded-4xl bg-teal-50">
          {character.image && (
            <Image
              src={character.image}
              alt={`${character.name}, saying WutUp?`}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              unoptimized={character.image.endsWith(".svg")}
              className="object-contain p-8"
            />
          )}
        </div>
        <div>
          <h1 className="text-5xl sm:text-7xl">{character.name}</h1>
          <div className="mt-5 space-y-4 text-lg text-ink-soft">
            {paragraphs(character.description).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {products.length > 0 && (
            <a href="#gear" className="btn-primary mt-8">
              Shop {character.name.replace(/^the\s+/i, "the ")} <span aria-hidden>↓</span>
            </a>
          )}
        </div>
      </section>

      {products.length > 0 && (
        <section id="gear" className="container-page scroll-mt-24 py-10" aria-labelledby="gear-heading">
          <h2 id="gear-heading" className="mb-8 text-4xl">Wear {character.name.replace(/^The\s+/, "the ")}</h2>
          <ProductGrid products={products} />
        </section>
      )}

      {others.length > 0 && (
        <section className="container-page py-16" aria-labelledby="others-heading">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 id="others-heading" className="text-4xl">The rest of the crew</h2>
            <Link href="/characters" className="shrink-0 font-display font-semibold underline-offset-4 hover:underline">
              All <span aria-hidden>→</span>
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {others.map((c, i) => (
              <li key={c.id}>
                <CharacterCard name={c.name} slug={c.slug} image={c.image} index={i + 1} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
