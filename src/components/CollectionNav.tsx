import Link from "next/link";
import type { Collection } from "@/lib/fourthwall-types";

/** Pills for browsing the shop by collection. `active` = the current collection's slug ("all" on /shop). */
export function CollectionNav({ collections, active }: { collections: Collection[]; active: string }) {
  const items = [{ slug: "all", name: "All", href: "/shop" }, ...collections.map((c) => ({ ...c, href: `/shop/${c.slug}` }))];
  return (
    <nav aria-label="Collections" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {items.map((c) => {
          const current = c.slug === active;
          return (
            <li key={c.slug}>
              <Link
                href={c.href}
                aria-current={current ? "page" : undefined}
                className={`block rounded-full px-4 py-2 font-display text-sm font-semibold transition ${
                  current ? "bg-ink text-white" : "border-2 border-ink/10 hover:border-ink"
                }`}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
