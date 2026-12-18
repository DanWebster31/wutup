import type { Metadata } from "next";
import { getPage, pageDef } from "@/lib/pages";
import { Markdown } from "./Markdown";

/** Title, description and canonical for an Admin → Pages page. */
export async function pageMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  return { title: page.title, description: page.description || undefined, alternates: { canonical: pageDef(slug)!.path } };
}

/**
 * Layout for the plain-text pages (About, Contact, Shipping & Returns, Privacy): title, intro and body
 * from Admin → Pages. `children` goes between the intro and the body (the contact cards).
 */
export async function InfoPage({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const { title, intro, updated, body } = await getPage(slug);
  return (
    <article className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-5xl sm:text-6xl">{title}</h1>
        {intro && <p className="mt-4 text-lg text-ink-soft sm:text-xl">{intro}</p>}
        {updated && <p className="mt-3 text-sm text-ink-soft">Last updated {updated}</p>}
      </header>
      <div className="rich mt-10 max-w-2xl text-lg leading-relaxed text-ink-soft">
        {children}
        <Markdown source={body} />
      </div>
    </article>
  );
}
