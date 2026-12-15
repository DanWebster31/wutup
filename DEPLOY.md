# Deploying WutUp? to Vercel

The site runs on **Vercel**, with **Neon** (Postgres) for site content and **Vercel Blob** for uploaded photos. Products, carts and checkout are **Fourthwall**. Every push to `main` deploys automatically.

## One-time setup

1. **Project** — in Vercel, *Add New → Project*, import `DanWebster31/wutup`. Framework: Next.js (auto-detected). Don't change the build settings: Vercel runs the `vercel-build` script, which applies database migrations, then builds.
2. **Storage** — connect a **Neon** database and a **Blob** store to the project (Storage tab). Create the Blob store with **Public** access (it can't be changed later). Neon sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`. Blob may only add `BLOB_STORE_ID`, which wasn't enough for Help Never Hurts — copy the store's `BLOB_READ_WRITE_TOKEN` (store page → Quickstart → **.env.local** tab) and add it as a Secret environment variable for Production and Preview.
3. **Fourthwall** — in the Fourthwall dashboard, *Settings → For Developers*:
   - copy the **Storefront token** (starts with `ptkn_`);
   - add a **webhook** to `https://wutupco.com/api/webhooks/fourthwall` for *Product created*, *Product updated* and *Collection updated*, and copy its **secret**;
   - after the first deploy, use the webhook's **Send test** button: the Vercel function log should show `[webhook] … refreshed fw:products` (a 401 means the secret doesn't match);
   - connect a checkout domain such as `checkout.wutupco.com` (or use the shop's Fourthwall domain).
4. **Environment variables** — *Settings → Environment Variables*, for Production and Preview:

   | Name | Value |
   | --- | --- |
   | `NEXTAUTH_SECRET` | a random string (`openssl rand -base64 32`) |
   | `FOURTHWALL_STOREFRONT_TOKEN` | the storefront token (server-only — never `NEXT_PUBLIC_`) |
   | `FOURTHWALL_CHECKOUT_DOMAIN` | e.g. `checkout.wutupco.com` |
   | `FOURTHWALL_WEBHOOK_SECRET` | the webhook's secret |
   | `FOURTHWALL_CURRENCY` | `USD` |
   | `NEXTAUTH_URL` | *(after connecting the domain)* `https://wutupco.com` |
   | `RESEND_API_KEY`, `EMAIL_FROM` | *(optional)* to email new admins their set-password link |

5. **Deploy** — *Deployments → Redeploy* (or push to `main`).
6. **Owner (primary admin)** — on your computer, run the setup script against the production database (copy the connection string from Neon or Vercel → Storage; it isn't saved anywhere):
   ```bash
   DATABASE_URL="postgres://…" npm run admin:owner -- <username> <email>
   ```
   The username is what you log in with; the email is for password-reset links. It asks for the password at a hidden prompt and stores only a bcrypt hash. Then log in at `/admin` to edit the homepage, characters and lookbook, and add other admins (Admins tab).

## Custom domain

*Settings → Domains*: add `wutupco.com` and `www.wutupco.com`, then create the DNS records Vercel shows at your domain registrar. Add `wutup.co` (and `www.wutup.co`) too and set them to **redirect** to `wutupco.com`. Then set `NEXTAUTH_URL` and redeploy.

## Search engines and link previews

- Set `NEXTAUTH_URL` to `https://wutupco.com` once the domain works: the sitemap, canonical links, structured data and link-preview images all use it.
- Preview deployments tell search engines to stay away (`robots.txt` disallows everything unless `VERCEL_ENV` is `production`).
- In [Google Search Console](https://search.google.com/search-console), add `wutupco.com` and submit `https://wutupco.com/sitemap.xml`. Its URL Inspection and the [Rich Results Test](https://search.google.com/test/rich-results) show whether product prices and stock are picked up.
- To see a link preview: paste a page's link into a message to yourself. Apps keep old previews for a while.

## Local development

The quickest way: `npm run dev:local` — runs a local Postgres (PGlite) with data in `.pglite/`, applies migrations, loads demo content the first time, and starts the site at http://localhost:3000. No accounts needed; without `FOURTHWALL_STOREFRONT_TOKEN` the shop shows demo products.

Alternatively, use a Neon **development branch** (Neon console: *Branches → New branch*), so it never touches live data. Put its connection string in `.env` as both `DATABASE_URL` and `DATABASE_URL_UNPOOLED`, then:

```bash
npx prisma migrate deploy   # create the tables
npm run db:seed             # demo content
npm run dev
```

Schema changes: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name what-changed`, commit the new folder in `prisma/migrations`.
