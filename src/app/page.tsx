import { getContent } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { FeaturedDrop } from "@/components/home/FeaturedDrop";
import { CharacterStrip } from "@/components/home/CharacterStrip";
import { HelloBand } from "@/components/home/HelloBand";
import { LookbookTeaser } from "@/components/home/LookbookTeaser";

// Rebuilt hourly, and right away when an admin saves (revalidatePath) or Fourthwall's webhook fires.
export const revalidate = 3600;

export default async function HomePage() {
  const content = await getContent();
  return (
    <>
      <Hero
        image={content.heroImage}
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
