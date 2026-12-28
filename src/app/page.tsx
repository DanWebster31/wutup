import type { Metadata } from "next";
import { DEFAULT_HERO_IMAGE, DEFAULT_META_DESCRIPTION, DEFAULT_META_TITLE, getContent } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { FeaturedDrop } from "@/components/home/FeaturedDrop";
import { CharacterStrip } from "@/components/home/CharacterStrip";
import { LookbookTeaser } from "@/components/home/LookbookTeaser";
import { JsonLd } from "@/components/JsonLd";
import { organizationLd } from "@/lib/structured-data";

// Rebuilt hourly, and right away when an admin saves (revalidatePath) or Fourthwall's webhook fires.
export const revalidate = 3600;

/** Admin → Homepage → Search & link previews. `absolute`: no " · WutUp?" added on the homepage. */
export async function generateMetadata(): Promise<Metadata> {
  const { metaTitle, metaDescription } = await getContent();
  const title = metaTitle || DEFAULT_META_TITLE;
  const description = metaDescription || DEFAULT_META_DESCRIPTION;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { title, description },
    twitter: { title, description },
  };
}

export default async function HomePage() {
  const content = await getContent();
  return (
    <>
      <JsonLd data={organizationLd()} />
      <Hero
        scenes={content.heroScenesOn}
        image={content.heroImage ?? DEFAULT_HERO_IMAGE}
        headline={content.heroHeadline}
        subhead={content.heroSubhead}
        buttonText={content.heroButtonText}
        buttonLink={content.heroButtonLink}
      />
      <FeaturedDrop slug={content.featuredCollection} heading={content.featuredHeading} />
      <CharacterStrip />
      <LookbookTeaser />
    </>
  );
}
