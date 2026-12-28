"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@prisma/client";
import type { Collection } from "@/lib/fourthwall-types";
import { useFormAction } from "@/components/useFormAction";
import { ImageField, type ImageFieldHandle } from "@/components/admin/ImageField";
import { Toggle } from "@/components/admin/Toggle";
import { Field, SaveBar } from "@/components/admin/Field";
import { DEFAULT_META_DESCRIPTION, DEFAULT_META_TITLE } from "@/lib/content-defaults";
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


export function HomepageForm({ content, collections }: { content: Content; collections: Collection[] }) {
  const image = useRef<ImageFieldHandle>(null);
  const background = useRef<ImageFieldHandle>(null);
  const { state, pending, onSubmit } = useFormAction(saveHomepage, (fd) => {
    image.current?.addTo(fd);
    background.current?.addTo(fd);
  });
  const [announcementOn, setAnnouncementOn] = useState(content.announcementOn);
  useEffect(() => {
    if (state?.ok) {
      image.current?.reset();
      background.current?.reset();
    }
  }, [state]);

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <Section title="Announcement bar">
        <Toggle name="announcementOn" label="Show the bar at the top of every page" defaultChecked={content.announcementOn} onChange={setAnnouncementOn} />
        <Field name="announcementText" label="Text" defaultValue={content.announcementText} maxLength={140} required={announcementOn} placeholder="Free sticker with every order 👋" />
        <Field name="announcementLink" label="Link (optional)" defaultValue={content.announcementLink ?? ""} placeholder="/shop/drop-01" hint="A page here, like /shop, or a full https:// address." />
      </Section>

      <Section title="Hero">
        <Toggle name="heroScenesOn" label="Characters with changing scenes (street, beach, moon)" defaultChecked={content.heroScenesOn} />
        <ImageField ref={image} name="heroImage" label="Image" current={content.heroImage} maxSize={3200} quality={0.93} hint="Only used when the changing scenes are off. Shown full width with nothing on top; the headline and button go under it. Without one, the street-art header (the same as the Fourthwall shop) is shown. Resized before upload." />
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

      <Section title="Content background">
        <Toggle name="contentBackgroundOn" label="Show a background behind every page's content" defaultChecked={content.contentBackgroundOn} />
        <ImageField
          ref={background}
          name="contentBackground"
          label="Picture"
          current={content.contentBackground}
          aspect="aspect-[25/18]"
          hint="Fills the page between the header and the footer, full width, repeating down long pages. Keep it light and plain so text stays easy to read. Without one, the white brick texture is used. Resized before upload."
        />
      </Section>

      <Section title="Search & link previews">
        <Field name="metaTitle" label="Title" defaultValue={content.metaTitle} maxLength={70} placeholder={DEFAULT_META_TITLE} hint="The homepage's title in Google results, the browser tab and link previews. About 60 characters. Leave blank for the one shown." />
        <Field name="metaDescription" label="Description" multiline rows={3} defaultValue={content.metaDescription} maxLength={200} placeholder={DEFAULT_META_DESCRIPTION} hint="The line under the title in Google results and link previews. About 150 characters. Leave blank for the one shown. Google can take a few days to pick up a change." />
      </Section>

      <SaveBar pending={pending} label="Save homepage" state={state} />
    </form>
  );
}
