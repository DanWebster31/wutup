import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ALL, listCollections } from "@/lib/fourthwall";
import type { Collection } from "@/lib/fourthwall-types";
import { requireAdminPage } from "../../guard";
import { CharacterForm } from "../CharacterForm";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props) {
  return { title: params.id === "new" ? "Add a character" : "Edit character" };
}

/** /admin/characters/new adds one; /admin/characters/<id> edits one. */
export default async function EditCharacter({ params }: Props) {
  await requireAdminPage(`/admin/characters/${params.id}`);
  const [character, collections] = await Promise.all([
    params.id === "new" ? null : db.character.findUnique({ where: { id: params.id } }),
    listCollections().catch((): Collection[] => []),
  ]);
  if (params.id !== "new" && !character) notFound();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/characters" className="text-sm font-semibold underline underline-offset-4">← All characters</Link>
      <h1 className="mt-3 text-4xl">{character ? character.name : "Add a character"}</h1>
      <div className="mt-6">
        <CharacterForm character={character} collections={collections.filter((c) => c.slug !== ALL)} />
      </div>
    </div>
  );
}
