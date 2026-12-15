"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";

/**
 * Shared behaviour for the bag drawer and the phone menu while `open`: focus moves to the element
 * marked `data-autofocus`, Tab stays inside the panel, Escape closes, the page behind doesn't
 * scroll, and focus goes back to what opened it (or `fallback`) when it closes. Closes on navigation.
 */
export function useModal(open: boolean, close: () => void, panel: RefObject<HTMLElement>, fallback?: string) {
  const opener = useRef<Element | null>(null);
  const pathname = usePathname();

  useEffect(() => close(), [pathname, close]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !panel.current) return;
      const focusable = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      // Back to whatever opened it, or the fallback if that's gone or can't take focus.
      const back = opener.current as HTMLElement | null;
      if (back?.isConnected && back !== document.body && !back.hasAttribute("disabled")) back.focus();
      else if (fallback) document.querySelector<HTMLElement>(fallback)?.focus();
    };
  }, [open, close, panel, fallback]);
}
