// Demo content for local development (`npm run dev:local` runs this once).
// Never run against production: the live site's content is edited in /admin.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// The cast. Collection slugs match the demo products in src/lib/fourthwall-mock.ts.
const CHARACTERS = [
  { name: "The Dog", slug: "the-dog", description: "Good boy. Asks WutUp? to everyone on the walk." },
  { name: "The Octopus", slug: "the-octopus", description: "Eight arms, eight waves. Very busy saying hi." },
  { name: "The Mugs", slug: "the-mugs", description: "Two coffee mugs. Morning people. Sort of." },
  { name: "The Beers", slug: "the-beers", description: "Clink. WutUp? Clink again." },
  { name: "The Phone", slug: "the-phone", description: "Rings just to say WutUp?. Never leaves a voicemail." },
  { name: "The Bird", slug: "the-bird", description: "Small, loud, early. Tweets one thing only." },
];

async function main() {
  await db.siteContent.upsert({
    where: { id: "site" },
    update: {},
    create: {
      id: "site",
      announcementOn: true,
      announcementText: "Free sticker with every order 👋",
      heroHeadline: "WutUp?",
      heroSubhead: "Cheeky streetwear & stickers for people who say hi first.",
      featuredCollection: "drop-01",
      featuredHeading: "Drop 01",
    },
  });
  for (const [i, c] of CHARACTERS.entries()) {
    await db.character.upsert({
      where: { slug: c.slug },
      update: {},
      // Placeholder art (public/demo/characters) until Dan's illustrations are uploaded in Admin → Characters.
      create: { ...c, image: `/demo/characters/${c.slug}.svg`, collection: c.slug, sortOrder: i },
    });
  }
  console.log(`Seeded site content and ${CHARACTERS.length} characters.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
