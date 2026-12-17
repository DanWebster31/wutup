import type { Metadata } from "next";
import { publishedCharacters } from "@/lib/characters";
import { CharacterCard } from "@/components/CharacterCard";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Characters",
  description: "Meet the WutUp? crew: a dog, an octopus, two mugs, two beers, a phone and a bird — all saying WutUp?",
  alternates: { canonical: "/characters" },
};

export default async function CharactersPage() {
  const characters = await publishedCharacters();
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl">Meet the crew</h1>
      <p className="mt-2 text-ink-soft">Everyone here says hi first. Pick a favorite and wear it.</p>
      {characters.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {characters.map((c) => (
            <li key={c.id}>
              <CharacterCard name={c.name} slug={c.slug} image={c.image} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 bg-paper px-6 py-12 text-center text-ink-soft">The crew is getting ready. Back soon.</p>
      )}
    </div>
  );
}
