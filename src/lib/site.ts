/**
 * While true, adding to the bag, checking out and signing in only show an
 * "under construction" message. Set to false (and redeploy) to open the shop.
 */
export const UNDER_CONSTRUCTION: boolean = true;

export const siteConfig = {
  name: "Alma Activa",
  legalName: "Alma Activa",
  title: "Alma Activa — Women's Activewear That Moves Like Water",
  tagline: "Move like water.",
  description:
    "Minimal, second-skin women's activewear: bra tank, sports bras, leggings, flares, bike shorts, tracksuit pants and a hooded jacket in black, brown, green and blue — free shipping in Israel over ₪350.",
  keywords: [
    "women's activewear",
    "activewear Israel",
    "sports bra",
    "high-rise leggings",
    "bike shorts",
    "tracksuit pants",
    "hooded jacket",
    "flare leggings",
    "tank top with built-in bra",
    "yoga leggings",
    "gym wear",
    "athleisure",
    "Alma Activa",
  ],
  locale: "en_IL",
  language: "en",
  currency: "ILS",
  country: "IL",
  themeColor: "#FAFAF7",
  email: "hello@almaactiva.example",
} as const;

/** Absolute origin of the site, without a trailing slash. */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function absoluteUrl(path = "/"): string {
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
