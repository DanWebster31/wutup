# WutUp? — build plan

Written Dec 15 2026, before any code. Each numbered step below is one small commit (or a few), reviewable on its own. Check a step off here when it lands.

## Decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Stack | Same as Help Never Hurts: Next.js **14.2** App Router + server actions, TypeScript, Tailwind 3, Prisma 5 + Postgres (Neon in production, PGlite locally via `npm run dev:local`), NextAuth v4 (JWT, credentials only), Vercel Blob, Vercel auto-deploys `main`. `.nvmrc` 20. | Dan's local Node is 19.7, so not Next 15. One set of habits across both projects. |
| Shop data | **Fourthwall Storefront API** (`https://storefront-api.fourthwall.com/v1/…`, `?storefront_token=`). Only ever called from the server (`src/lib/fourthwall.ts`); the token stays in `FOURTHWALL_STOREFRONT_TOKEN`, never `NEXT_PUBLIC_`. | The docs don't say the token is safe to expose; server-only costs nothing. |
| No token | `src/lib/fourthwall-mock.ts` returns a handful of made-up products/collections in the same shape, and the cart lives in memory per cookie. The site says "Demo products" in a small banner. | The site runs locally with no Fourthwall account. |
| Products, prices, orders | Stay in Fourthwall's dashboard. Not copied into Postgres. | Dan's call; no syncing bugs. |
| Caching | Shop pages use ISR (`revalidate = 3600`) and fetches tagged `fw:products`, `fw:collections`, `fw:product:<slug>`, `fw:collection:<slug>`. `POST /api/webhooks/fourthwall` checks `X-Fourthwall-Hmac-SHA256` (HMAC-SHA256 of the raw body, base64, with `FOURTHWALL_WEBHOOK_SECRET`) and calls `revalidateTag` for `PRODUCT_CREATED`, `PRODUCT_UPDATED`, `COLLECTION_UPDATED`. | Fourthwall has no product-deleted event: archiving or hiding a product sends `PRODUCT_UPDATED`, and the hourly revalidate covers anything missed. |
| Cart | Cart id in an httpOnly cookie (`wutup_cart`). Add / change quantity / remove are server actions that call Fourthwall's `/v1/carts…`. Cart drawer + `/cart` page. "Checkout" redirects to `https://<FOURTHWALL_CHECKOUT_DOMAIN>/checkout/?cartCurrency=USD&cartId=<id>`. | Payments, tax, shipping and fulfilment all stay with Fourthwall. |
| Currency | USD only at launch (`FOURTHWALL_CURRENCY`, default `USD`). | Fourthwall supports 17; a switcher can come later. |
| Admin accounts | Same roles as Help Never Hurts: `User.role` = `owner` / `admin`; `npm run admin:owner -- <username> <email>` with a hidden password prompt; `/admin/login` takes a username or email; login rate limiting in Postgres; every admin page calls `requireAdminPage()`, every admin action `requireAdmin()` / `requireOwner()`. | Asked for. |
| Adding admins | **Difference from Help Never Hurts:** there are no public sign-ups here, so the owner adds an admin by name + email, and the site makes a single-use **set-password link** (7 days, only a SHA-256 stored). The owner copies it and sends it; if `RESEND_API_KEY` is set it's also emailed. "Forgot password?" uses the same kind of link. | In Help Never Hurts admins sign up first; WutUp? has no sign-up page. |
| Email signups | Stored in Postgres (`Subscriber`: email, source page, created, unsubscribed). Admin list + CSV export. Honeypot + 5-per-IP-an-hour limit like HNH's sign-up guard. No emails are sent from the site yet; unsubscribe link only once we start sending. | Asked for; keeps the list portable to any email tool. |
| Uploads | Same `src/lib/storage.ts` (Vercel Blob in production, `public/uploads` locally), photos resized on the device before upload (`preparePhoto`, like HNH). | Same as HNH. |
| Fonts | **Titan One** for page titles and section headings (lookalike of the logo's Adobe font Sausage); **Plus Jakarta Sans** for buttons, labels and small headings; **Figtree** for text. Both from `next/font/google`. | The Fourthwall shop's fonts, so the site and shop look like one (was Fredoka/Nunito until Dec 2026). |
| Colors | The logo's blue-teal `#0087ac` is the brand color (`teal-500`); buttons use the darker `#006682` so white text passes contrast. Ink `#1a1a1a` on white, lots of white space. | WCAG AA like HNH. |
| Name | Always **WutUp?** with the question mark in anything people read. Code/DB use `wutup`. | Brand rule. |

## Data model (Postgres)

- `User` — id, email, name, handle (login name), passwordHash, role (`owner` / `admin`), createdAt. Only admins have accounts.
- `LoginAttempt` — loginHash, ipHash, createdAt (HNH copy).
- `PasswordToken` — userId, tokenHash, purpose (`setup` / `reset`), expiresAt, usedAt.
- `SiteContent` — one row (`id = "site"`): announcement text + on/off + optional link; hero image URL, headline, subhead, button text, button link; featured collection slug + optional heading.
- `Character` — name, slug, image URL, description, collection slug (Fourthwall), sortOrder, published.
- `LookbookPhoto` — image URL, width, height, caption, optional product slug, sortOrder.
- `Subscriber` — email (unique), source, ipHash, createdAt, unsubscribedAt.
- `SignupAttempt` — ipHash, createdAt (rate limit).

## Pages

Public: `/` (announcement bar, hero, featured drop, characters strip, lookbook teaser), `/shop` (all), `/shop/[collection]`, `/products/[slug]` (gallery, size picker, sold-out sizes disabled, add to cart, size guide, details from `additionalInformation`), `/cart`, `/characters`, `/characters/[slug]` (bio + its collection's products), `/lookbook`, `/about`, `/contact`, `/shipping-returns`, `/privacy`, `not-found`. Footer email signup on every page.

SEO: `metadata` per page, `sitemap.ts` (pages, collections, products, characters), `robots.ts` (blocks `/admin`, `/api`, `/cart`), JSON-LD `Product` (with offers + availability) on product pages and `Organization` on home, canonical URLs on `wutupco.com`. Open Graph: a default 1200×630 JPEG made from the logo; product and character pages get their own generated images (`opengraph-image.tsx` with `next/og`).

Admin (`/admin`, tabs): Overview · Homepage (hero, announcement, featured drop) · Characters · Lookbook · Email signups · Admins.

## Steps (one commit each, roughly)

1. ✅ **Skeleton** — Next/Tailwind/Prisma setup, schema + first migration, PGlite `dev:local`, seed, `admin:owner`, layout with header/footer placeholders, CLAUDE.md / README.md / DEPLOY.md, `.env.example`.
2. ✅ **Fourthwall client** — typed client, mock data, currency formatting, cache tags; `/shop` listing all products.
3. **Collections + product page** — `/shop/[collection]`, `/products/[slug]` with gallery and size picker.
4. ✅ **Cart + checkout** — cart cookie, server actions, cart drawer and `/cart`, redirect to Fourthwall checkout.
5. ✅ **Webhook + ISR** — `/api/webhooks/fourthwall` with signature check; tests for the HMAC.
6. ✅ **Admin login** — NextAuth, `/admin/login`, guard, rate limiting, forgot/set password links.
7. ✅ **Admin: homepage + announcement + featured drop** — `SiteContent` form, collection picker from Fourthwall, image upload.
8. ✅ **Home page** — announcement bar, hero, featured drop, characters, lookbook teaser.
9. ✅ **Characters** — admin CRUD + reorder; `/characters`, `/characters/[slug]`.
10. ✅ **Lookbook** — admin upload (multiple), captions, "Shop this look" product, arrow reorder (⤒/↑/↓); `/lookbook` masonry grid.
11. ✅ **Email signups** — footer form, admin list, CSV export.
12. ✅ **Admins tab** — add (setup link) / remove, owner only.
13. ✅ **Static pages** — About, Contact, Shipping & Returns, Privacy.
14. ✅ **SEO + OG** — metadata, sitemap, robots, JSON-LD, OG images.
15. ✅ **Brand pass** — real logo and icon in `public/brand`, palette from the logo's `#0087ac`, favicon/app icon, logo in header/footer/hero/admin/preview images, mobile checks at 375px. Still waiting on art: the hand-lettered "WutUp?" bubble and the character illustrations.

## Things Dan needs to do (no code)

- Fourthwall: Settings → For Developers → copy the **Storefront token** → `FOURTHWALL_STOREFRONT_TOKEN` in Vercel.
- Fourthwall: connect a checkout domain (e.g. `checkout.wutupco.com`) or tell me the shop's Fourthwall domain → `FOURTHWALL_CHECKOUT_DOMAIN`.
- Fourthwall: add a webhook to `https://wutupco.com/api/webhooks/fourthwall` for Product created / Product updated / Collection updated → copy its secret to `FOURTHWALL_WEBHOOK_SECRET`.
- Create the Fourthwall collections the site points at (e.g. one per character, plus a "drop" collection).
- ✅ Logo and icon are in `public/brand`. Still to send: the hand-lettered "WutUp?" speech bubble (SVG) for `SpeechBubble`, and the character art (PNG with a transparent background, uploaded in Admin → Characters).
- Vercel project + Neon + Blob, same as Help Never Hurts (DEPLOY.md).
- Domains: `wutupco.com` + `www`, and `wutup.co` set to redirect.

## Open questions

- Drafted (step 13), Dan to review before launch: About and Contact wording; Shipping & Returns (from Fourthwall's default buyer terms on help.fourthwall.com and its terms of service, checked Dec 2026); Privacy (from what the code stores — not legal advice).
- Should the footer signup also go to Fourthwall's own email list (it has one)? For now it's only in Postgres.
