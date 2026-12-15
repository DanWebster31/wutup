"use client";

import { useRef, useState, useTransition } from "react";
import type { Character } from "@prisma/client";
import type { Collection } from "@/lib/fourthwall-types";
import { slugify } from "@/lib/slug";
import { useFormAction } from "@/components/useFormAction";
import { ImageField, type ImageFieldHandle } from "@/components/admin/ImageField";
import { Toggle } from "@/components/admin/Toggle";
import { Field, SaveBar } from "@/components/admin/Field";
import { deleteCharacter, saveCharacter } from "./actions";

export function CharacterForm({ character, collections }: { character: Character | null; collections: Collection[] }) {
  const image = useRef<ImageFieldHandle>(null);
  const { state, pending, onSubmit } = useFormAction(saveCharacter, (fd) => image.current?.addTo(fd));
  // The web address follows the name until someone edits it (or the character already exists).
  const [slug, setSlug] = useState(character?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!character);
  const [deleting, startDelete] = useTransition();

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {character && <input type="hidden" name="id" value={character.id} />}
      <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ImageField
          ref={image}
          name="image"
          label="Art"
          current={character?.image ?? null}
          transparent
          maxSize={1600}
          aspect="aspect-[4/5]"
          hint="PNG with a see-through background works best."
        />
        <div className="space-y-5">
          <Field
            name="name"
            label="Name"
            required
            maxLength={60}
            defaultValue={character?.name}
            placeholder="The Dog"
            onChange={(e) => !slugTouched && setSlug(slugify((e.target as HTMLInputElement).value))}
          />
          <Field
            name="slug"
            label="Web address"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug((e.target as HTMLInputElement).value);
            }}
            maxLength={60}
            hint={`wutupco.com/characters/${slugify(slug) || "…"}`}
          />
          <div>
            <label htmlFor="f-collection" className="label">Fourthwall collection</label>
            <select id="f-collection" name="collection" defaultValue={character?.collection ?? ""} className="input">
              <option value="">None yet</option>
              {collections.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <p className="mt-1 text-sm text-ink-soft">Their products show on their page. Linked collections don&apos;t show as filters on /shop.</p>
          </div>
          <Toggle name="published" label="Show on the site" defaultChecked={character?.published ?? true} />
        </div>
      </div>
      <Field name="description" label="About them" multiline rows={5} maxLength={1500} defaultValue={character?.description} hint="A few lines. Blank lines start a new paragraph." />

      <SaveBar pending={pending} label={character ? "Save" : "Add character"} state={state}>
        {character && (
          <button
            type="button"
            aria-disabled={deleting}
            onClick={() => {
              if (deleting || !confirm(`Delete ${character.name}? Their art is deleted too. Products in Fourthwall aren't touched.`)) return;
              startDelete(async () => void (await deleteCharacter(character.id)));
            }}
            className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            {deleting ? "Deleting…" : "Delete character"}
          </button>
        )}
      </SaveBar>
    </form>
  );
}
