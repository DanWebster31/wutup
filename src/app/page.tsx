import { DEFAULT_HERO_IMAGE, getContent } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { FeaturedDrop } from "@/components/home/FeaturedDrop";
import { CharacterStrip } from "@/components/home/CharacterStrip";
import { HelloBand } from "@/components/home/HelloBand";
import { LookbookTeaser } from "@/components/home/LookbookTeaser";
import { JsonLd } from "@/components/JsonLd";
import { organizationLd } from "@/lib/structured-data";

// Rebuilt hourly, and right away when an admin saves (revalidatePath) or Fourthwall's webhook fires.
export const revalidate = 3600;

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const content = await getContent();
  return (
    <>
      <JsonLd data={organizationLd()} />
      <Hero
        image={content.heroImage ?? DEFAULT_HERO_IMAGE}
        headline={content.heroHeadline}
        subhead={content.heroSubhead}
        buttonText={content.heroButtonText}
        buttonLink={content.heroButtonLink}
      />
      <FeaturedDrop slug={content.featuredCollection} heading={content.featuredHeading} />
      <HelloBand />
      <CharacterStrip />
      <LookbookTeaser />
    </>
  );
}
