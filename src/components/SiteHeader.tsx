import Link from "next/link";
import { MAIN_NAV } from "@/lib/nav";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { CartButton } from "./cart/CartButton";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="WutUp? home" className="-my-1 shrink-0">
          <Logo decorative className="h-9 sm:h-10" />
        </Link>
        <nav aria-label="Main" className="hidden gap-6 font-display font-semibold md:flex">
          {MAIN_NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-teal-700">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <CartButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
