import "server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { accounts, customers } from "@/db/schema";
import { getSiteUrl } from "@/lib/site";

const siteUrl = getSiteUrl();

const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days

/** Google sign-in is switched on as soon as both env vars are present. */
export const isGoogleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/**
 * Email + password is offered as a fallback for shoppers without a Google account.
 * Set AUTH_EMAIL_PASSWORD=false to offer Google only.
 */
export const isEmailPasswordEnabled = process.env.AUTH_EMAIL_PASSWORD !== "false";

const trustedOrigins = [siteUrl];
if (process.env.VERCEL_URL) trustedOrigins.push(`https://${process.env.VERCEL_URL}`);
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) trustedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

// `next build` imports this module while collecting route info; a placeholder keeps the
// build working before env vars exist. At runtime the real BETTER_AUTH_SECRET is required.
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

export const auth = betterAuth({
  appName: "Alma Activa",
  baseURL: process.env.BETTER_AUTH_URL ?? siteUrl,
  secret: process.env.BETTER_AUTH_SECRET ?? (isBuildPhase ? "build-phase-placeholder-secret-0000000000" : undefined),
  trustedOrigins,
  database: drizzleAdapter(db, {
    provider: "sqlite",
    // Better Auth's "user" model is our `customers` table.
    schema: { user: customers, account: accounts },
  }),
  // No sessions table: the whole session lives in an encrypted, http-only cookie (`cookieCache`
  // below). This empty store stops Better Auth from reading or writing sessions in the database,
  // so once the cookie is missing or expired the customer is simply signed out.
  // Trade-off: a session can't be revoked from the server before it expires.
  secondaryStorage: {
    get: () => null,
    getAndDelete: () => null,
    set: () => {},
    delete: () => {},
    increment: () => 1,
  },
  rateLimit: { storage: "memory" },
  // Cloudflare's own client-IP header, so login rate limits apply per visitor.
  advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  // Likewise, the short-lived Google sign-in state is kept in a cookie, not a table.
  account: { storeStateStrategy: "cookie" },
  socialProviders: isGoogleConfigured
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : {},
  emailAndPassword: {
    enabled: isEmailPasswordEnabled,
    minPasswordLength: 8,
  },
  session: {
    expiresIn: SESSION_SECONDS,
    cookieCache: { enabled: true, strategy: "jwe", maxAge: SESSION_SECONDS },
  },
  plugins: [nextCookies()], // must stay last
});

export type AuthSession = typeof auth.$Infer.Session;
