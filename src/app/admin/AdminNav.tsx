"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/characters", label: "Characters" },
  { href: "/admin/lookbook", label: "Lookbook" },
  { href: "/admin/signups", label: "Signups" },
  { href: "/admin/admins", label: "Admins" },
];

// Pages for signed-out admins: no tabs there.
const AUTH_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/set-password"];

export function AdminNav() {
  const pathname = usePathname();
  if (AUTH_PAGES.includes(pathname)) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Admin" className="-mx-4 overflow-x-auto px-4">
        <ul className="flex w-max gap-2">
          {TABS.map((t) => {
            const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full px-4 py-2 font-display text-sm font-semibold transition ${
                    active ? "bg-ink text-white" : "border-2 border-ink/10 hover:border-ink"
                  }`}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/admin/login" })}
        className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
      >
        Log out
      </button>
    </div>
  );
}
