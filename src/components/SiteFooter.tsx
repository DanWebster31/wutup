import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";
import { Logo } from "./Logo";
import { SignupForm } from "./SignupForm";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/characters", label: "Characters" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/shipping-returns", label: "Shipping & Returns" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2">
        <div>
          <Logo variant="stacked" className="h-24" />
          <SignupForm />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-6 gap-y-3 text-white/90 sm:grid-cols-3">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-teal-300">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="container-page flex flex-wrap justify-between gap-2 border-t border-white/15 py-6 text-sm text-white/70">
        <p>© {new Date().getFullYear()} WutUp?</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white">{CONTACT_EMAIL}</a>
      </div>
    </footer>
  );
}
