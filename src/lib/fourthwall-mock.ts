// Demo products for running without FOURTHWALL_STOREFRONT_TOKEN — same shapes as the real API.
// Made up; pictures are placeholders in public/demo. Collection slugs match prisma/seed.ts.
import type { Collection, FwImage, Product, Stock, Variant } from "./fourthwall-types";

const USD = (value: number) => ({ value, currency: "USD" });
const UNLIMITED: Stock = { type: "UNLIMITED" };
const SOLD_OUT: Stock = { type: "LIMITED", inStock: 0 };

const img = (file: string): FwImage => ({ id: file, url: `/demo/${file}.svg`, width: 800, height: 800 });

const APPAREL_SIZES = ["S", "M", "L", "XL", "2XL"];

function sized(
  slug: string,
  price: number,
  opts: { soldOut?: string[]; color?: string; swatch?: string; images?: FwImage[]; upcharge?: Record<string, number> } = {},
): Variant[] {
  return APPAREL_SIZES.map((size) => ({
    id: `${slug}-${size}`.toLowerCase(),
    name: opts.color ? `${opts.color} / ${size}` : size,
    sku: `${slug}-${size}`.toUpperCase(),
    unitPrice: USD(price + (opts.upcharge?.[size] ?? 0)),
    attributes: { description: size, size: { name: size }, color: opts.color ? { name: opts.color, swatch: opts.swatch ?? "#ffffff" } : null },
    stock: opts.soldOut?.includes(size) ? SOLD_OUT : UNLIMITED,
    images: opts.images ?? [],
  }));
}

function oneSize(slug: string, price: number, name = "One size"): Variant[] {
  return [{ id: `${slug}-os`, name, sku: `${slug}-OS`.toUpperCase(), unitPrice: USD(price), attributes: { description: name }, stock: UNLIMITED, images: [] }];
}

const DETAILS = [
  { type: "SIZE_AND_FIT" as const, title: "Size & fit", bodyHtml: "<p>Unisex relaxed fit. Size down for a closer fit.</p>" },
  { type: "GUARANTEE_AND_RETURNS" as const, title: "Returns", bodyHtml: "<p>Printed to order. See Shipping &amp; Returns.</p>" },
];

function product(p: { slug: string; name: string; description: string; images: FwImage[]; variants: Variant[]; soldOut?: boolean }): Product {
  return {
    id: `demo-${p.slug}`,
    type: "PRODUCT",
    state: { type: p.soldOut ? "SOLD_OUT" : "AVAILABLE" },
    access: { type: "PUBLIC" },
    additionalInformation: p.variants.length > 1 ? DETAILS : [],
    createdAt: "2026-12-01T00:00:00Z",
    updatedAt: "2026-12-01T00:00:00Z",
    ...p,
    description: `<p>${p.description}</p>`,
  };
}

export const products: Product[] = [
  product({
    slug: "og-wave-tee",
    name: "OG Wave Tee",
    description: "The hand. The wink. The question. Heavyweight cotton, printed front.",
    images: [img("hand-tee-white"), img("hand-tee-black")],
    // Two colours, each with its own photo (the page switches photos with the colour).
    variants: [
      ...sized("og-wave-tee-white", 28, { color: "White", swatch: "#ffffff", images: [img("hand-tee-white")], soldOut: ["S"], upcharge: { "2XL": 3 } }),
      ...sized("og-wave-tee-black", 28, { color: "Black", swatch: "#1a1a1a", images: [img("hand-tee-black")], upcharge: { "2XL": 3 } }),
    ],
  }),
  product({
    slug: "og-wave-hoodie",
    name: "OG Wave Hoodie",
    description: "Teal hoodie, waving hand on the chest. Brushed fleece inside.",
    images: [img("hand-hoodie-teal")],
    variants: sized("og-wave-hoodie", 58, { upcharge: { "2XL": 4 } }),
  }),
  product({
    slug: "good-boy-tee",
    name: "Good Boy Tee",
    description: "The dog says WutUp? to everyone on the walk. So should you.",
    images: [img("dog-tee")],
    variants: sized("good-boy-tee", 28),
  }),
  product({
    slug: "eight-waves-hoodie",
    name: "Eight Waves Hoodie",
    description: "Eight arms means eight waves. Pink, soft, very busy.",
    images: [img("octopus-hoodie")],
    variants: sized("eight-waves-hoodie", 58, { soldOut: ["M", "L"] }),
  }),
  product({
    slug: "morning-mugs-tee",
    name: "Morning Mugs Tee",
    description: "Two mugs, one question, zero alarms.",
    images: [img("mugs-tee")],
    variants: sized("morning-mugs-tee", 28),
  }),
  product({
    slug: "clink-tee",
    name: "Clink Tee",
    description: "Two beers catching up. Wear it to the thing.",
    images: [img("beers-tee")],
    variants: sized("clink-tee", 28),
    soldOut: true,
  }),
  product({
    slug: "ring-ring-cap",
    name: "Ring Ring Cap",
    description: "The phone calls just to say WutUp?. Embroidered dad cap.",
    images: [img("phone-cap")],
    variants: oneSize("ring-ring-cap", 32),
  }),
  product({
    slug: "early-bird-tote",
    name: "Early Bird Tote",
    description: "Small bird, big bag. Heavy canvas tote.",
    images: [img("bird-tote")],
    variants: oneSize("early-bird-tote", 24),
  }),
  product({
    slug: "wave-sticker",
    name: "Wave Sticker",
    description: "3 inch die-cut vinyl. Weatherproof. Stick it on everything.",
    images: [img("sticker-hand")],
    variants: oneSize("wave-sticker", 4),
  }),
  product({
    slug: "the-whole-crew-sticker-pack",
    name: "The Whole Crew Sticker Pack",
    description: "All seven characters, one pack. Die-cut vinyl.",
    images: [img("sticker-pack")],
    variants: oneSize("the-whole-crew-sticker-pack", 14, "Pack of 7"),
  }),
];

const COLLECTIONS: (Omit<Collection, "id"> & { products: string[] })[] = [
  { slug: "drop-01", name: "Drop 01", description: "The first drop.", products: ["og-wave-tee", "og-wave-hoodie", "good-boy-tee", "eight-waves-hoodie", "wave-sticker"] },
  { slug: "tees", name: "Tees", description: "", products: ["og-wave-tee", "good-boy-tee", "morning-mugs-tee", "clink-tee"] },
  { slug: "hoodies", name: "Hoodies", description: "", products: ["og-wave-hoodie", "eight-waves-hoodie"] },
  { slug: "accessories", name: "Hats & Bags", description: "", products: ["ring-ring-cap", "early-bird-tote"] },
  { slug: "stickers", name: "Stickers", description: "", products: ["wave-sticker", "the-whole-crew-sticker-pack"] },
  { slug: "the-dog", name: "The Dog", description: "", products: ["good-boy-tee", "the-whole-crew-sticker-pack"] },
  { slug: "the-octopus", name: "The Octopus", description: "", products: ["eight-waves-hoodie", "the-whole-crew-sticker-pack"] },
  { slug: "the-mugs", name: "The Mugs", description: "", products: ["morning-mugs-tee", "the-whole-crew-sticker-pack"] },
  { slug: "the-beers", name: "The Beers", description: "", products: ["clink-tee", "the-whole-crew-sticker-pack"] },
  { slug: "the-phone", name: "The Phone", description: "", products: ["ring-ring-cap", "the-whole-crew-sticker-pack"] },
  { slug: "the-bird", name: "The Bird", description: "", products: ["early-bird-tote", "the-whole-crew-sticker-pack"] },
];

export const collections: Collection[] = [
  { id: "demo-all", slug: "all", name: "All", description: "" },
  ...COLLECTIONS.map((c) => ({ id: `demo-${c.slug}`, slug: c.slug, name: c.name, description: c.description })),
];

export function productsIn(slug: string): Product[] {
  if (slug === "all") return products;
  const c = COLLECTIONS.find((c) => c.slug === slug);
  return c ? c.products.map((s) => products.find((p) => p.slug === s)!).filter(Boolean) : [];
}
