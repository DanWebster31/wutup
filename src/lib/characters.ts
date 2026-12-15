import "server-only";
import { db } from "./db";

/** Published characters in Admin → Characters order. */
export function publishedCharacters() {
  return db.character.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

/** Plain-text description → paragraphs (blank lines split them). */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
