import Link from "next/link";
import { NavCheckbox } from "@/components/admin/NavCheckbox";
import { db } from "@/lib/db";
import { getPage } from "@/lib/pages";
import { requireAdminPage } from "../guard";
import { MoveButtons } from "./MoveButtons";

export const metadata = { title: "Characters" };
export const dynamic = "force-dynamic";

export default async function AdminCharacters({ searchParams }: { searchParams: { saved?: string; deleted?: string } }) {
  await requireAdminPage("/admin/characters");
  const [characters, page] = await Promise.all([
    db.character.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    getPage("characters"),
  ]);
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl">Characters</h1>
        <Link href="/admin/characters/new" className="btn-dark">＋ Add a character</Link>
      </div>
      <p className="mt-2 text-ink-soft">
        In this order on the homepage and /characters. Each one can link to a Fourthwall collection of their products.
      </p>
      <div className="mt-4">
        <NavCheckbox slug="characters" defaultChecked={page.showInNav} label="Show Characters in the nav" />
      </div>
      {(searchParams.saved || searchParams.deleted) && (
        <p role="status" className="mt-4 rounded-2xl bg-teal-50 px-4 py-2 text-sm">{searchParams.saved ? "Saved ✓" : "Deleted ✓"}</p>
      )}
      {characters.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-paper px-6 py-10 text-center text-ink-soft">No characters yet.</p>
      ) : (
        <ol className="mt-6 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
          {characters.map((c, i) => (
            <li key={c.id} className="flex items-center gap-4 p-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-paper">
                {c.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image} alt="" className="h-full w-full object-contain p-1" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/characters/${c.id}`} className="font-display text-lg font-semibold hover:text-teal-700">{c.name}</Link>
                  {!c.published && <span className="rounded-full bg-pop-300/60 px-2 py-0.5 text-xs font-semibold">Hidden</span>}
                </p>
                <p className="truncate text-sm text-ink-soft">
                  {c.collection ? <>Collection: {c.collection}</> : "No collection linked"}
                  {" · "}
                  <Link href={`/characters/${c.slug}`} target="_blank" className="underline underline-offset-2">/characters/{c.slug}</Link>
                </p>
              </div>
              <MoveButtons id={c.id} name={c.name} first={i === 0} last={i === characters.length - 1} />
              <Link href={`/admin/characters/${c.id}`} className="btn-secondary px-4 py-2 text-sm">Edit</Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
