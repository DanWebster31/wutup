# WutUp?

Website for **WutUp?**, a cheeky unisex streetwear and sticker brand. Owner: Dan Webster. Domain: wutupco.com (wutup.co redirects to it). GitHub: `DanWebster31/wutup` (private). Sister project and the pattern for everything here: `../help-never-hurts`.

The build plan, decisions and remaining steps: `docs/PLAN.md` — tick steps off there as they land.

## Run it

```bash
npm install
npm run dev:local                              # http://localhost:3000 — local PGlite Postgres in .pglite/, seeds demo content on first run
npm run dev:local:reset                        # wipe the local database and start fresh
npm run dev                                    # alternative: Neon dev-branch DATABASE_URL in .env (run migrate deploy + db:seed first)
npm run db:migrate -- --name what-changed      # after editing schema.prisma; commit the migration
# Never pass --shadow-database-url pointing at the local PGlite DB: Prisma wipes the shadow database.
# To write a migration by hand: prisma migrate diff --from-url <local url> --to-schema-datamodel prisma/schema.prisma --script
npm run typecheck && npm run lint && npm test   # tests: node:test via tsx, files named *.test.ts
```

Hosting: Vercel (auto-deploys `main`) + Neon Postgres + Vercel Blob — see `DEPLOY.md`. Local dev uses PGlite or a Neon **dev branch**, never production. Homebrew Postgres can't be installed on this Mac.

Local Node is 19.7, which is why this is **Next.js 14**, not 15. Node 19 has no global `File` — don't use `instanceof File` on the server. Deploy on Node 20+ (`.nvmrc`).

## Stack & layout

Next.js 14 App Router + server actions · TypeScript · Tailwind · Prisma + Postgres (Neon) · NextAuth v4 (JWT, credentials only) · Vercel Blob · Fourthwall Storefront API.

- **Fourthwall owns products, prices, collections, carts, checkout and orders.** Don't copy them into Postgres or rebuild any of it. The Storefront API is called only from the server; `FOURTHWALL_STOREFRONT_TOKEN` must never be `NEXT_PUBLIC_` or reach the browser. Without a token the site uses demo products.
- Fourthwall client: `src/lib/fourthwall.ts` (server-only; `get`/`getAll` follow paging from `page=0`, size 50, until `paging.hasNextPage` is false — **0-based paging is unconfirmed**, so `getAll` also stops when a page adds nothing new; check it once a real token is in). Fetches are cached an hour and tagged (`TAGS`: `fw:products`, `fw:collections`, `fw:product:<slug>`, `fw:collection:<slug>`) for the webhook to refresh. Types and pure helpers (`formatMoney`, `priceRange`, `isSoldOut`, `inStock`) in `src/lib/fourthwall-types.ts` (client-safe). Demo data: `src/lib/fourthwall-mock.ts` + pictures in `public/demo` (collection slugs match the seeded characters). Bundles are ignored. `shopCollections()` (`src/lib/shop.ts`) = the /shop filter pills: every collection except `all` and those linked to a character.
- Cart (`src/lib/cart.ts`, server-only): the cart lives in Fourthwall (`POST /v1/carts`, `/carts/{id}/add|change|remove`, uncached via `storefrontRequest`); we keep only its id in the httpOnly `wutup_cart` cookie (30 days). An expired/checked-out cart (404) is forgotten and a new one made on the next add. **Unconfirmed against the real API** (docs are vague): that `change` sets an absolute quantity and that `remove` wants the line's current quantity — test once a token is in. Demo carts (no token) live in server memory and vanish on restart. Checkout = `checkoutAction` → `https://<FOURTHWALL_CHECKOUT_DOMAIN>/checkout/?cartCurrency=USD&cartId=…` (domain may include https://); missing domain, empty cart or demo mode → `/cart?checkout=unavailable`. **Pages never read the cart cookie** — that would make every page dynamic and break ISR. The browser loads the cart from `GET /api/cart` (`CartProvider` in the layout, reloads on focus/bfcache return) and changes it with the server actions in `src/app/cart/actions.ts`, which return the new `CartView` (`src/lib/cart-types.ts`, never includes the cart id). UI: `CartButton` (header, count badge), `CartDrawer` (dialog: Escape/✕/backdrop close, focus trapped, focus goes back to the opener or the bag button), `CartLines` (shared with `/cart`, noindex). While saving, buttons use `aria-disabled` and ignore clicks rather than `disabled` — a disabled button drops keyboard focus.
- Webhook: `POST /api/webhooks/fourthwall` (`src/lib/webhook.ts` + tests). Checks `X-Fourthwall-Hmac-SHA256` = base64 HMAC-SHA256 of the **raw** body with `FOURTHWALL_WEBHOOK_SECRET` (constant-time; 503 if the secret isn't set, 401 if wrong) before parsing, then `revalidateTag`: PRODUCT_CREATED/UPDATED → `fw:products` (every product fetch carries it); COLLECTION_UPDATED → `fw:collections` + `fw:collection:<slug>`. Everything else gets a 200 and is ignored so Fourthwall doesn't retry. No product-deleted event exists — archiving/hiding sends PRODUCT_UPDATED; the hourly revalidate is the backstop. Tags live in `src/lib/cache-tags.ts`. Demo products don't go through `fetch`, so tags only matter with a real token. Try it locally: put a secret in `.env`, sign a body with `openssl dgst -sha256 -hmac "$SECRET" -binary | base64` and POST it with that header.
- Postgres holds only the site's own content: `SiteContent` (one row, id `"site"`: hero, announcement bar, featured collection — read with `getContent()` in `src/lib/content.ts`, which falls back to `DEFAULT_CONTENT`), `Character`, `LookbookPhoto`, `Subscriber`, plus admin accounts (`User`, `PasswordToken`, `LoginAttempt`) and `SignupAttempt`.
- Admin access: `User.role` = `"owner"` (Dan) or `"admin"`; `isAdmin` / `isOwner` in `src/lib/auth.ts`. Only admins have accounts — no public sign-up. `currentUser()` returns null for anyone who isn't an admin. Owner setup: `npm run admin:owner -- <username> <email>` (`scripts/set-owner.ts`, copied from Help Never Hurts: hidden prompt, min 12 chars, bcrypt 12, one owner). Never put admin passwords in code, `.env`, chat or commits. Forms that call server actions use `useFormAction` (`src/components/useFormAction.ts`, ignores a second submit while pending) and return `FormState` (`src/lib/formState.ts`).
- Admin login (`/admin/login`, NextAuth credentials field `login` = username or email; `?next=` limited to `/admin` paths). Every admin page calls `requireAdminPage(path)` and every admin action `requireAdmin()` / `requireOwner()` (`src/app/admin/guard.ts`) — the layout isn't re-rendered on in-app navigation, so it can't be the check. `/admin` Overview shows which Vercel variables are missing. Tabs live in `AdminNav.tsx` (`TABS`) — add one per admin section as it's built. Admin pages set titles with `{ absolute: "… · WutUp?" }` (the layout's template only reaches child segments).
- Password links (`src/lib/passwordTokens.ts`, `PasswordToken`): `/admin/set-password?token=…` for both new admins (`setup`, 7 days) and Forgot password (`reset`, 1 hour, max 3 an hour per account, same reply whether or not the account exists). Only a SHA-256 is stored; a new link voids older unused ones of the same kind; the link is claimed before the password is saved so it can't be used twice; using one clears that account's login lockout. Min 12 characters (`MIN_PASSWORD`), same as `admin:owner`. The page sends no referrer. Emails go through `src/lib/email.ts` (Resend; without `RESEND_API_KEY` they're written to the server log — that's how to get a link locally).
- Admin → Homepage (`/admin/homepage`, `saveHomepage` in its `actions.ts`): announcement bar (on/off, text ≤140, optional link), hero (image, headline, subhead, button text + link), featured drop (a Fourthwall collection, checked to exist, + optional heading). Links go through `cleanLink` (`src/lib/links.ts`: a path here — "shop" becomes "/shop" — or a full https:// address; `//host` and `javascript:` refused). Saving calls `revalidatePath("/", "layout")` because the announcement bar is on every page; a replaced or removed hero image is deleted from storage.
- Admin form pieces (`src/components/admin`): `ImageField` (resizes/converts on the device with `preparePhoto` from `src/lib/images.ts` — JPEG on white, or WebP/PNG with `transparent` for character art; the file input has no name, the parent's `useFormAction` `prepare` calls `addTo(formData)`, which adds the file, `<name>Width`/`<name>Height` and `remove<Name>=on`), `Toggle` (switch that posts `name=on`). Server side, check uploads with `isUpload` (`src/lib/upload.ts`), never `instanceof File` (Node 19).
- Login rate limiting: `src/lib/rateLimit.ts` (same as Help Never Hurts — 5 wrong per name / 20 per IP in 15 minutes, hashes only, in Postgres because serverless instances share no memory).
- Uploads: `src/lib/storage.ts` (Vercel Blob when `BLOB_READ_WRITE_TOKEN`/`BLOB_STORE_ID` is set, else `public/uploads`). The Blob store must be **Public**. `@vercel/blob` needs Node 20+, so it's imported lazily.
- `src/lib/site.ts` — `SITE_URL` (NEXTAUTH_URL → Vercel production URL → localhost), `BRAND_NAME`, `CONTACT_EMAIL`.

## Brand

- The name is always **WutUp?** — with the question mark — in anything people read (titles, alt text, emails, metadata). `wutup` in code, URLs and the DB.
- Main logo: the teal waving, winking hand with "WutUp?". Illustrations (dog, octopus, mugs, beers, phone, bird) "say" WutUp? in a hand-lettered speech bubble. Dan adds logo and art files to `public/brand`; `src/components/Logo.tsx` is a placeholder until then.
- Playful but clean: bold rounded type (Fredoka headings/buttons, Nunito text), lots of white space, streetwear-lookbook feel, mobile-first.
- Colors in `tailwind.config.ts`. The teal is a **placeholder** until the logo's exact hex is known. Check WCAG AA contrast before adding colors (4.5:1 normal text, 3:1 large text and icons); `teal-700` is the button color with white text.
- Bump `BRAND_VERSION` in `src/lib/brand.ts` whenever the logo, icon or share image changes.
- Phones: text boxes are 16px+ under 768px (`globals.css`) so iOS doesn't zoom; `body { overflow-x: clip }`. Don't block pinch-zoom.

## Working agreements

- Small commits Dan can review; one step of `docs/PLAN.md` at a time.
- Verify UI changes in the browser (desktop and 375px mobile) before calling them done.
- Commits are authored as Dan Webster.
