# Alma Activa — activewear storefront

A mobile-first, light and minimal online store for women's activewear, built with **Next.js 16 (App Router) + React 19**, **Stripe Checkout**, **Google sign-in** and **Cloudflare D1** (SQLite). Deploys to **Cloudflare Workers**.

- **Home**: story-style hero of 10-second clips (swipe/tap to skip, auto-advances), then the full collection.
- **10 SS27 pieces, all from the Itzak Melech tech packs** (SS27-0001 … 0010), sizes S–L, in black, brown, green and blue (Pantone 19-4201 / 19-0914 / 17-0112 / 16-4114): Nest Bra Tank, Wren Sports Bra, Plume Layered Sports Bra, Drift Hooded Jacket, Flight Leggings, Glide Bonded Leggings, Soar Flare Leggings, Flight 5-Inch Shorts, Glide 3-Inch Shorts and Drift Tracksuit Pants. Each has the full spec-sheet size chart, its construction details, product shots rendered from the tech-pack colourway flats with the Alma Activa logo, and a looping video of a figure wearing it.
- **Product page**: color swatches (shareable `?color=blue` links), size picker, add to bag, details.
- **Bag tab**: bottom tab bar on phones (Home · Shop · Bag · Account). The bag is saved on the device, synced across tabs, and saved to the account once signed in.
- **Checkout**: Stripe Checkout in ₪ (cards, Apple Pay, Google Pay, Link). Prices always come from the server.
- **Accounts**: "Continue with Google" (plus an optional email + password fallback). Customers can see their order history with payment status and how they paid.

---

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in the values (see below)
npm run db:local                # creates the tables in a local D1 database
npm run dev                     # http://localhost:3000
```

Node 20.9+ is required.

## Database

| Table | What it stores |
| --- | --- |
| `customers` | One row per shopper, created on first sign-in (name, email, Google avatar, Stripe customer id) |
| `accounts` | How they sign in: Google, or a hashed password. Managed by Better Auth |
| `carts` | The signed-in customer's current bag, one row each |
| `orders` | One row per order: number (#1001…), items with prices frozen at purchase, totals, shipping address, status (`pending` → `paid` → `fulfilled`, or `cancelled` / `refunded`), and payment status, method, card brand + last 4, Stripe ids and receipt URL |

There is no sessions table: the login is an encrypted cookie that lasts 30 days, so it can't be revoked from the server before then (changing `BETTER_AUTH_SECRET` signs everyone out).

- Schema in code: `src/db/schema.ts` (Drizzle ORM). The SQL lives in `drizzle/`.
- After changing the schema: `npm run db:generate`, then `npm run db:local` (this computer) and `npm run db:remote` (live).
- Look at the live data in the Cloudflare dashboard, under D1 → `alma-activa-db`.

## Environment variables

| Key | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your site URL, e.g. `https://your-domain.com` (`http://localhost:3000` locally). |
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

How a payment flows: **Checkout** → a `pending` order (with its items) is saved → the customer pays on Stripe → the webhook updates the payment status and payment method and marks the order `paid`. The success page also syncs right away, so customers see the result even before the webhook arrives.

> **Selling from Israel:** Stripe can charge in ₪, but it doesn't open accounts for businesses registered in Israel. You'd need a Stripe account in a supported country (for example a US or UK company). Otherwise, switch `src/actions/checkout.ts` and `src/lib/orders.ts` to a local processor; the database tables stay the same.

## Deploy to Cloudflare

The database is a Cloudflare D1 binding, so the site has to run on Cloudflare Workers.

1. **Tables:** `npm run db:remote` (again whenever a new migration is added; run it before deploying).
2. **Secrets:** run `npx wrangler secret put <KEY>` for `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `BETTER_AUTH_URL` (`https://almaactiva.com`).
3. **Site URL:** set `NEXT_PUBLIC_SITE_URL=https://almaactiva.com` where the build runs. It is baked in at build time.
4. **Deploy:** `npm run cf:deploy`.
5. **Stripe:** add the webhook endpoint `https://almaactiva.com/api/webhooks/stripe` with the events listed above.
6. **Google:** add `https://almaactiva.com/api/auth/callback/google` as an authorized redirect URI.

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
| Hero videos | `public/videos/hero-lunge.mp4`, `hero-jog.mp4`, `hero-2.mp4`, `hero-3.mp4` (see `public/videos/README.md`) |
| Logo, favicons, share image | `scripts/brand/geometry.mjs` → `npm run assets` |
| Colors, spacing, radius | CSS variables at the top of `src/app/globals.css` |
| Shipping rules | `src/lib/money.ts` |

The first two hero clips (lunges, jogging) are edited stock footage kept in `public/videos`; the other two stream from Mixkit (commercial use allowed). Run `npm run videos:download` to host those yourself, and replace them all with your own footage before launch.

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
    api/cart/             saved bag of the signed-in customer
    api/webhooks/stripe/  payment status updates
    sitemap.ts robots.ts manifest.ts icon.svg apple-icon.png
  actions/checkout.ts     server action → Stripe Checkout
  components/             UI (CSS Modules)
  db/                     Drizzle schema + client
  lib/                    catalog, cart store, auth, stripe, orders, seo
scripts/                  asset generator, video downloader
drizzle/                  SQL migrations for D1
```

## Scripts

| Command | |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop / production build / serve |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run db:generate` · `db:local` · `db:remote` | Create a migration · apply it locally · apply it live |
| `npm run cf:preview` · `cf:deploy` | Run the Cloudflare build locally · deploy it |
| `npm run assets` | Regenerate logo, icons and share image |
| `npm run videos:download` | Self-host the mock hero clips |
