import Link from "next/link";
import { getContent } from "@/lib/content";

// Skeleton home page: reads the hero from Postgres so the database wiring is proven.
// The real home (announcement bar, featured drop, characters, lookbook) is step 8.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getContent();
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-start justify-center gap-6 py-16">
      <h1 className="text-6xl sm:text-8xl">{content.heroHeadline}</h1>
      {content.heroSubhead && <p className="max-w-xl text-xl text-ink-soft">{content.heroSubhead}</p>}
      <Link href={content.heroButtonLink} className="btn-primary text-lg">
        {content.heroButtonText}
      </Link>
    </section>
  );
}
