"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LOGO_HEADER_URL } from "@/lib/brand";

/**
 * The logo on its white oval, centred in the header. On the homepage it's bigger and hangs below the bar
 * over the top of the photo (like the Fourthwall shop); on other pages it stays inside the bar so it
 * doesn't cover page content. Once the homepage is scrolled, it tucks into the bar too, so the sticky
 * header doesn't float the oval over the headline and products.
 */
export function HeaderLogo() {
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const hanging = usePathname() === "/" && atTop;
  return (
    <Link
      href="/"
      aria-label="WutUp? home"
      className={`absolute left-1/2 -translate-x-1/2 rounded-[50%] transition-all duration-200 motion-reduce:transition-none ${hanging ? "top-1" : "top-1/2 -translate-y-1/2"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG; next/image adds nothing here */}
      <img src={LOGO_HEADER_URL} alt="" width={261} height={184} className={`w-auto transition-all duration-200 motion-reduce:transition-none ${hanging ? "h-28 sm:h-40" : "h-16 sm:h-20"}`} />
    </Link>
  );
}
