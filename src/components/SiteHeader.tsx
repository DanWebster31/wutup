import Link from "next/link";
import { MAIN_NAV } from "@/lib/nav";
import { HeaderLogo } from "./HeaderLogo";
import { MobileMenu } from "./MobileMenu";
import { CartButton } from "./cart/CartButton";

/**
 * Like the Fourthwall shop: links on the left, the bag on the right, and the logo on a white oval in the
 * middle (hanging over the photo on the homepage: see HeaderLogo).
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white">
      <div className="container-page relative grid h-16 grid-cols-2 items-center gap-4 sm:h-20">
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
        <HeaderLogo />
        <div className="flex justify-end">
          <CartButton />
        </div>
      </div>
    </header>
  );
}
