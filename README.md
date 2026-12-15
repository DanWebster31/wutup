<p align="center"><strong>WutUp?</strong><br>
Cheeky unisex streetwear and stickers. A teal hand waves, winks and asks the only question that matters.</p>

---

## What's in here

| Feature | Where |
| --- | --- |
| **Shop** — every product, by collection, product pages with a size picker; products, prices and stock come live from Fourthwall | `/shop`, `/shop/[collection]`, `/products/[slug]` |
| **Cart → checkout** — cart on our site, then Fourthwall's hosted checkout (payment, tax, shipping, fulfilment) | `/cart` |
| **Characters** — the dog, the octopus, the mugs, the beers, the phone and the bird; each links to its products | `/characters` |
| **Lookbook** — photos with captions | `/lookbook` |
| **Email signup** in the footer | every page |
| **Admin** — homepage hero, announcement bar, featured drop, characters, lookbook, email signups (CSV), admins | `/admin` |

Products, prices and orders stay in Fourthwall's dashboard — the site only reads them.

The build plan and the decisions behind it are in **[docs/PLAN.md](docs/PLAN.md)**.

## Tech

Next.js 14 (App Router, server actions) · TypeScript · Tailwind CSS · Prisma + Postgres (Neon) · Vercel Blob · NextAuth · Fourthwall Storefront API. Hosted on Vercel — see **[DEPLOY.md](DEPLOY.md)**.

## Run it locally

```bash
npm install
cp .env.example .env        # set NEXTAUTH_SECRET
npm run dev:local           # local Postgres + demo content, http://localhost:3000
```

No Fourthwall token? The shop shows demo products, so everything runs without an account.

Make yourself an admin on the local database (asks for a password at a hidden prompt):

```bash
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable" npm run admin:owner -- <username> <email>
```

Run it while `npm run dev:local` is running, then log in at `/admin`.

`npm run dev:local:reset` wipes the local database and starts fresh. `npm test` runs the tests.

## Going to production

See **[DEPLOY.md](DEPLOY.md)** — Vercel + Neon + Vercel Blob, Fourthwall token and webhook, environment variables and domains.
