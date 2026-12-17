import Link from "next/link";

export function SectionHeading({ title, href, linkText = "See all" }: { title: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-teal-700">
          {linkText} <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}
