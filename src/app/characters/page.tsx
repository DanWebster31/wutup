import { publishedCharacters } from "@/lib/characters";
import { CharacterCard } from "@/components/CharacterCard";
import { pageMetadata } from "@/components/InfoPage";
import { getPage } from "@/lib/pages";

export const revalidate = 3600;

// Title and intro: Admin → Pages.
export const generateMetadata = () => pageMetadata("characters");

export default async function CharactersPage() {
  const [characters, page] = await Promise.all([publishedCharacters(), getPage("characters")]);
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl">{page.title}</h1>
      {page.intro && <p className="mt-2 text-ink-soft">{page.intro}</p>}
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
