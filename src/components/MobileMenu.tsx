"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { NavLink } from "@/lib/pages";
import { useModal } from "./useModal";
import { Logo } from "./Logo";

/**
 * Phones: a ☰ button that opens the menu full-screen. The panel is portaled to <body>: the header's
 * backdrop blur would otherwise trap a `fixed` panel inside the header's 64px box.
 * Links: the pages switched on in Admin → Pages (`getNav`).
 */
export function MobileMenu({ main, more }: { main: NavLink[]; more: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useModal(open, close, panel, "[data-menu-button]");

  return (
    <>
      <button
        type="button"
        data-menu-button
        onClick={() => setOpen(true)}
        aria-label="Menu"
        aria-expanded={open}
        className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper md:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open &&
        createPortal(
        <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-white md:hidden">
          <div className="container-page flex h-16 items-center justify-between">
            <Logo variant="stacked" className="h-12" />
            <button type="button" data-autofocus onClick={close} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full text-2xl hover:bg-paper">
              ✕
            </button>
          </div>
          <nav aria-label="Main" className="container-page flex-1 overflow-y-auto py-6">
            <ul className="space-y-2">
              {main.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={close} className="block py-2 font-headline text-4xl hover:text-teal-700">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            {more.length > 0 && (
            <ul className="mt-8 space-y-3 border-t border-ink/10 pt-6">
              {more.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={close} className="text-lg text-ink-soft hover:text-ink">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            )}
          </nav>
        </div>,
          document.body,
        )}
    </>
  );
}
