import { SpeechBubble } from "./SpeechBubble";

/** Layout for the plain-text pages (About, Contact, Shipping & Returns, Privacy). */
export function InfoPage({ title, intro, updated, children }: { title: string; intro?: React.ReactNode; updated?: string; children: React.ReactNode }) {
  return (
    <article className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <SpeechBubble className="mb-6 text-xl" />
        <h1 className="text-5xl sm:text-6xl">{title}</h1>
        {intro && <p className="mt-4 text-lg text-ink-soft sm:text-xl">{intro}</p>}
        {updated && <p className="mt-3 text-sm text-ink-soft">Last updated {updated}</p>}
      </header>
      <div className="rich mt-10 max-w-2xl text-lg leading-relaxed text-ink-soft">{children}</div>
    </article>
  );
}
