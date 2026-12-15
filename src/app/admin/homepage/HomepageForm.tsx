"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@prisma/client";
import type { Collection } from "@/lib/fourthwall-types";
import { useFormAction } from "@/components/useFormAction";
import { ImageField, type ImageFieldHandle } from "@/components/admin/ImageField";
import { Toggle } from "@/components/admin/Toggle";
import { saveHomepage } from "./actions";

type Content = Omit<SiteContent, "updatedAt">;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-3xl border-2 border-ink/10 p-6">
      <legend className="px-2 font-display text-xl font-bold">{title}</legend>
      <div className="space-y-5">{children}</div>
    </fieldset>
  );
}

function Field({ label, hint, ...input }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${input.name}`;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} className="input" aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-ink-soft">{hint}</p>}
    </div>
  );
}

export function HomepageForm({ content, collections }: { content: Content; collections: Collection[] }) {
  const image = useRef<ImageFieldHandle>(null);
  const { state, pending, onSubmit } = useFormAction(saveHomepage, (fd) => image.current?.addTo(fd));
  const [announcementOn, setAnnouncementOn] = useState(content.announcementOn);
  useEffect(() => {
    if (state?.ok) image.current?.reset();
  }, [state]);

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <Section title="Announcement bar">
        <Toggle name="announcementOn" label="Show the bar at the top of every page" defaultChecked={content.announcementOn} onChange={setAnnouncementOn} />
        <Field name="announcementText" label="Text" defaultValue={content.announcementText} maxLength={140} required={announcementOn} placeholder="Free sticker with every order 👋" />
        <Field name="announcementLink" label="Link (optional)" defaultValue={content.announcementLink ?? ""} placeholder="/shop/drop-01" hint="A page here, like /shop, or a full https:// address." />
      </Section>

      <Section title="Hero">
        <ImageField ref={image} name="heroImage" label="Image" current={content.heroImage} hint="A wide lookbook photo works best. It's resized before upload." />
        <Field name="heroHeadline" label="Headline" defaultValue={content.heroHeadline} maxLength={80} required />
        <Field name="heroSubhead" label="Line under it (optional)" defaultValue={content.heroSubhead} maxLength={200} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="heroButtonText" label="Button text" defaultValue={content.heroButtonText} maxLength={40} required />
          <Field name="heroButtonLink" label="Button link" defaultValue={content.heroButtonLink} placeholder="/shop" required />
        </div>
      </Section>

      <Section title="Featured drop">
        <div>
          <label htmlFor="f-featuredCollection" className="label">Fourthwall collection</label>
          <select id="f-featuredCollection" name="featuredCollection" defaultValue={content.featuredCollection ?? ""} className="input">
            <option value="">None — hide this section</option>
            {collections.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <p className="mt-1 text-sm text-ink-soft">Its products show on the homepage. Make new collections in Fourthwall&apos;s dashboard.</p>
        </div>
        <Field name="featuredHeading" label="Heading (optional)" defaultValue={content.featuredHeading ?? ""} maxLength={80} placeholder="Uses the collection's name if empty" />
      </Section>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-ink/10 bg-white/95 px-4 py-4 backdrop-blur">
        <button aria-disabled={pending} className="btn-dark">{pending ? "Saving…" : "Save homepage"}</button>
        <p aria-live="polite" className="text-sm">
          {state?.error ? <span role="alert" className="rounded-2xl bg-pop-300/40 px-3 py-1.5">{state.error}</span> : state?.ok ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
