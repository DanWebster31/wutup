import Link from "next/link";

export function SectionHeading({ title, href, linkText = "See all" }: { title: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="text-4xl sm:text-5xl">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 font-display font-semibold underline-offset-4 hover:underline">
          {linkText} <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}
