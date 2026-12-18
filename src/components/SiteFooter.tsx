import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";
import { Logo } from "./Logo";
import { getNav } from "@/lib/pages";
import { SignupForm } from "./SignupForm";

/** Plain and light, like the Fourthwall shop's footer, with the email signup. */
export async function SiteFooter() {
  const { footer } = await getNav();
  return (
    <footer className="mt-24 border-t border-ink/10 bg-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2">
        <div>
          <Logo variant="stacked" className="h-16" />
          <SignupForm />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {footer.map((l) => (
            <Link key={l.href} href={l.href} className="underline-offset-4 hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="container-page flex flex-wrap justify-between gap-2 border-t border-ink/10 py-6 text-xs text-ink-soft">
        <p>© {new Date().getFullYear()} WutUp?</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-ink hover:underline">{CONTACT_EMAIL}</a>
      </div>
    </footer>
  );
}
