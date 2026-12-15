import "server-only";
import { db } from "./db";
import { ALL, listCollections } from "./fourthwall";

/**
 * Collections to offer as shop filters: everything except Fourthwall's built-in "all" and the
 * collections that belong to a character (those are reached from /characters instead).
 */
export async function shopCollections() {
  const [collections, characters] = await Promise.all([
    listCollections(),
    db.character.findMany({ where: { collection: { not: null } }, select: { collection: true } }),
  ]);
  const characterSlugs = new Set(characters.map((c) => c.collection));
  return collections.filter((c) => c.slug !== ALL && !characterSlugs.has(c.slug));
}
