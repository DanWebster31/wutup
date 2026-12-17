import Link from "next/link";
import { MAIN_NAV } from "@/lib/nav";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { CartButton } from "./cart/CartButton";

/** Like the Fourthwall shop: the stacked logo in the middle, links on the left, the bag on the right. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white">
      <div className="container-page grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 sm:h-20">
        <div className="flex items-center">
          <MobileMenu />
          <nav aria-label="Main" className="hidden gap-6 text-sm font-medium md:flex">
            {MAIN_NAV.map((n) => (
              <Link key={n.href} href={n.href} className="underline-offset-4 hover:underline">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <Link href="/" aria-label="WutUp? home">
          <Logo variant="stacked" decorative className="h-12 sm:h-16" />
        </Link>
        <div className="flex justify-end">
          <CartButton />
        </div>
      </div>
    </header>
  );
}
