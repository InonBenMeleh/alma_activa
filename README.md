# Alma Activa — activewear storefront

A mobile-first, light and minimal online store for women's activewear, built with **Next.js 16 (App Router) + React 19**, **Stripe Checkout**, **Google sign-in** and **PostgreSQL**. Ready to deploy on **Vercel**.

- **Home**: story-style hero of 10-second clips (swipe/tap to skip, auto-advances), then the full collection.
- **10 SS27 pieces, all from the Itzak Melech tech packs** (SS27-0001 … 0010), sizes S–L, in black, brown, green and blue (Pantone 19-4201 / 19-0914 / 17-0112 / 16-4114): Nest Bra Tank, Wren Sports Bra, Plume Layered Sports Bra, Drift Hooded Jacket, Flight Leggings, Glide Bonded Leggings, Soar Flare Leggings, Flight 5-Inch Shorts, Glide 3-Inch Shorts and Drift Tracksuit Pants. Each has the full spec-sheet size chart, its construction details, product shots rendered from the tech-pack colourway flats with the bird logo, and a looping video of a figure wearing it.
- **Product page**: color swatches (shareable `?color=blue` links), size picker, add to bag, details.
- **Bag tab**: bottom tab bar on phones (Home · Shop · Bag · Account). The bag is saved on the device and synced across tabs.
- **Checkout**: Stripe Checkout in ₪ (cards, Apple Pay, Google Pay, Link). Prices always come from the server.
- **Accounts**: "Continue with Google" (plus an optional email + password fallback). Customers can see their order history with payment status and how they paid.

---

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in the values (see below)
docker compose up -d            # local Postgres — or use a Neon database
npm run db:push                 # creates all tables
npm run dev                     # http://localhost:3000
```

Node 20.9+ is required.

## Database

| Table | What it stores |
| --- | --- |
| `customers` | One row per shopper, created on first sign-in (name, email, Google avatar, Stripe customer id) |
| `orders` | The bag at checkout: customer, status (`pending` → `paid` → `fulfilled`, or `cancelled` / `refunded`), subtotal, shipping, total, shipping address, readable number (#1001…) |
| `order_items` | Each line of the order: product, color, size, quantity, price frozen at purchase time |
| `payments` | Linked to both customer and order: status (`pending`, `processing`, `succeeded`, `failed`, `expired`, `refunded`…), **how they paid** (`card`, `apple_pay`, `google_pay`, `link`…), card brand + last 4, Stripe ids, receipt URL, paid-at |
| `sessions`, `accounts`, `verifications` | Sign-in data managed by Better Auth |

- Schema in code: `src/db/schema.ts` (Drizzle ORM). Plain SQL version: `sql/schema.sql`.
- `npm run db:push` syncs the schema. For versioned migrations use `npm run db:generate` then `npm run db:migrate`.
- `npm run db:studio` opens a browser UI to look at the tables.

## Environment variables

| Key | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your site URL, e.g. `https://your-domain.com` (`http://localhost:3000` locally). Optional on Vercel — see below |
| `DATABASE_URL` | Postgres connection string (Neon / Supabase / docker) |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Same as the site URL |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Cloud Console (below) |
| `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | From `stripe listen` locally, or the webhook endpoint in the Dashboard |
| `AUTH_EMAIL_PASSWORD` | Optional. Set to `false` to offer Google sign-in only |

### Google sign-in

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Create credentials → OAuth client ID → Web application**.
2. Authorized JavaScript origins: `http://localhost:3000` and `https://YOUR-DOMAIN`.
3. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google` and `https://YOUR-DOMAIN/api/auth/callback/google`.
4. Copy the client id and secret into `.env.local`, and publish the OAuth consent screen when you go live.

The button is text-only. If you'd like Google's branded button, use the assets from Google's [sign-in branding guidelines](https://developers.google.com/identity/branding-guidelines).

### Stripe

1. Use test keys while building. Test card: `4242 4242 4242 4242`, any future date and any CVC.
2. Local webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`. Copy the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`.
3. Production: Dashboard → Developers → Webhooks → add endpoint `https://YOUR-DOMAIN/api/webhooks/stripe` with these events:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`.
4. Turn payment methods (Apple Pay, Google Pay…) on or off in Dashboard → Settings → Payment methods. Checkout shows whatever you enable.

How a payment flows: **Checkout** → a `pending` order + its items + a `pending` payment are saved → the customer pays on Stripe → the webhook updates the payment status and payment method and marks the order `paid`. The success page also syncs right away, so customers see the result even before the webhook arrives.

> **Selling from Israel:** Stripe can charge in ₪, but it doesn't open accounts for businesses registered in Israel. You'd need a Stripe account in a supported country (for example a US or UK company). Otherwise, switch `src/actions/checkout.ts` and `src/lib/orders.ts` to a local processor; the database tables stay the same.

## Deploy to Vercel

The project is ready for Vercel as it is: Next.js is auto-detected (`vercel.json` only pins the framework), Analytics and Speed Insights are already wired into the layout, and the site URL falls back to Vercel's own `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` when `NEXT_PUBLIC_SITE_URL` isn't set. The build needs no environment variables and never touches the database.

### 1. Import the project

Commit `package-lock.json`, push the repo to GitHub, then **vercel.com → Add New → Project → Import**. Leave the framework preset (Next.js) and build settings alone.

Prefer the CLI? `npx vercel` links and creates a preview deployment, `npx vercel --prod` ships to production.

### 2. Add a database

**Storage → Create Database → Neon**, and connect it to the project. Vercel adds `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED`. Then create the tables once:

```bash
npx vercel link                  # if you haven't already
npx vercel env pull .env.local   # copies the project's variables locally
npm run db:push                  # drizzle-kit uses DATABASE_URL_UNPOOLED when it exists
```

Run `npm run db:push` again whenever `src/db/schema.ts` changes. It is deliberately not part of the build, so a preview deployment can never alter your data. By default previews share the database; the Neon integration can create a database branch per preview if you want them isolated.

### 3. Environment variables

**Settings → Environment Variables.** The keys are the ones in the table above.

| Key | Production | Preview |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | required (`openssl rand -base64 32`) | required |
| `STRIPE_SECRET_KEY` | live key (test key until you launch) | test key |
| `STRIPE_WEBHOOK_SECRET` | from the production webhook endpoint (step 4) | not needed |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | required for Google sign-in | optional |
| `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_URL` | your custom domain. Skip until you add one and the `*.vercel.app` URL is used | **leave unset**, so previews use their own URL for redirects and canonical links |

`NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.

### 4. After the first deploy

1. **Stripe:** add the webhook endpoint `https://YOUR-DOMAIN/api/webhooks/stripe` (events listed above) and put its signing secret in `STRIPE_WEBHOOK_SECRET`, then redeploy. Preview deployments sit behind Vercel's Deployment Protection, so Stripe can't reach them; only set the webhook up for production.
2. **Google:** add `https://YOUR-DOMAIN/api/auth/callback/google` as an authorized redirect URI. Preview URLs change on every deploy, so Google sign-in is for the production domain only.
3. **Domain:** Settings → Domains. Then set `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` to it and redeploy.
4. **Region:** Settings → Functions → pick the region closest to your database, so queries stay fast.
5. **Analytics / Speed Insights:** switch them on in the project. The packages are already installed.

## SEO: what's built in

- Static pages for home, shop and products. They're fast, crawlable HTML, and the hero headline is real text (a quick LCP).
- A title, description and canonical URL for every page, plus Open Graph and Twitter cards (`public/og.jpg`, and product images for product pages).
- Structured data (JSON-LD): `Organization`, `WebSite`, `ItemList`, `BreadcrumbList` and a `ProductGroup` with 15 color × size variants. Each variant includes price in ILS, availability, shipping and the 30-day return policy, so products are eligible for Google rich results.
- `sitemap.xml` (with product images), `robots.txt` (private pages excluded), web app manifest, favicons and app icons.
- Optimized images (AVIF/WebP via `next/image`), font loading with swap, security headers and accessible markup (skip link, labelled controls, reduced-motion support).

After launch, verify the domain in **Google Search Console**, submit `/sitemap.xml`, and connect **Google Merchant Center** for free product listings.

## Make it yours

| What | Where |
| --- | --- |
| Products, prices, copy, sizes, size charts | `src/lib/catalog.ts` |
| Product images | `public/products/<slug>/<color>.jpg` (+ `-detail.jpg`), rendered from the tech packs. Swap in photos with the same names. |
| Product videos | `public/products/<slug>/video.mp4` + `video.jpg` poster (set `hasVideo` in the catalog). |
| Hero videos | `public/videos/hero-1.mp4 … hero-3.mp4` (see `public/videos/README.md`) |
| Logo, favicons, share image | `scripts/brand/geometry.mjs` → `npm run assets` |
| Colors, spacing, radius | CSS variables at the top of `src/app/globals.css` |
| Shipping rules | `src/lib/money.ts` |

The hero currently streams free mock clips from Mixkit (Mixkit Stock Video Free License, commercial use allowed). Run `npm run videos:download` to host them yourself, and replace them with your own footage before launch.

## Project structure

```
src/
  app/                    routes (App Router)
    page.tsx              home: hero stories + collection
    shop/                 all products + color filter
    products/[slug]/      product page (static, JSON-LD)
    cart/                 bag tab
    login/  account/      Google sign-in, order history
    checkout/success/     confirmation (syncs with Stripe)
    api/auth/[...all]/    Better Auth handler
    api/webhooks/stripe/  payment status updates
    sitemap.ts robots.ts manifest.ts icon.svg apple-icon.png
  actions/checkout.ts     server action → Stripe Checkout
  components/             UI (CSS Modules)
  db/                     Drizzle schema + client
  lib/                    catalog, cart store, auth, stripe, orders, seo
scripts/                  asset generator, video downloader
sql/schema.sql            plain SQL version of the schema
```

## Scripts

| Command | |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop / production build / serve |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run db:push` · `db:generate` · `db:migrate` · `db:studio` | Database |
| `npm run assets` | Regenerate logo, icons and share image |
| `npm run videos:download` | Self-host the mock hero clips |
