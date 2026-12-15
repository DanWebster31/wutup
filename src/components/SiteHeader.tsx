import Link from "next/link";
import { Logo } from "./Logo";
import { CartButton } from "./cart/CartButton";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/characters", label: "Characters" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="WutUp? home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-6 font-display font-semibold md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-teal-700">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/shop" className="btn-dark px-4 py-2 text-sm md:hidden">
            Shop
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
