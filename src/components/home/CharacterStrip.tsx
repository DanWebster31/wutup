import { db } from "@/lib/db";
import { CharacterCard } from "../CharacterCard";
import { SectionHeading } from "./SectionHeading";

/** The cast, in Admin → Characters order. Swipes sideways on phones, a row on desktop. */
export async function CharacterStrip() {
  const characters = await db.character.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, image: true },
  });
  if (!characters.length) return null;
  return (
    <section className="bg-white py-16" aria-labelledby="characters-heading">
      <div className="container-page">
        <div id="characters-heading">
          <SectionHeading title="Meet the crew" href="/characters" />
        </div>
      </div>
      <ul className="container-page flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto pb-2 sm:scroll-px-6 lg:scroll-px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {characters.map((c, i) => (
          <li key={c.id} className="w-[60%] shrink-0 snap-start sm:w-[34%] lg:w-[22%]">
            <CharacterCard {...c} index={i} />
          </li>
        ))}
      </ul>
    </section>
  );
}
