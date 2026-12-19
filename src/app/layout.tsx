import type { Metadata, Viewport } from "next";
import { Figtree, Plus_Jakarta_Sans, Titan_One } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_URL } from "@/lib/site";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { DEFAULT_CONTENT_BACKGROUND, getContent } from "@/lib/content";

// Titan One for page titles and section headings: a free lookalike of the logo's lettering (Adobe's
// Sausage). The Fourthwall shop's type for the rest, so the two sites still feel like one: Plus
// Jakarta Sans for buttons, labels and small headings, Figtree for text.
const headline = Titan_One({ subsets: ["latin"], weight: "400", variable: "--font-headline" });
const display = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WutUp? — Cheeky streetwear & stickers",
    template: "%s · WutUp?",
  },
  description: "Unisex streetwear and stickers starring a waving hand, a dog, an octopus, mugs, beers, a phone and a bird — all saying WutUp?",
  openGraph: { siteName: "WutUp?", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Admin → Homepage → Content background, behind everything between the header and the footer.
  const { contentBackground, contentBackgroundOn } = await getContent();
  const background = contentBackgroundOn ? (contentBackground ?? DEFAULT_CONTENT_BACKGROUND) : null;
  return (
    <html lang="en" className={`${headline.variable} ${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-dark">
          Skip to content
        </a>
        <CartProvider>
          <AnnouncementBar />
          <SiteHeader />
          <main
            id="main"
            className="content-bg flex-1"
            style={background ? ({ "--content-bg": `url(${JSON.stringify(background)})` } as React.CSSProperties) : undefined}
          >
            {children}
          </main>
          <SiteFooter />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
