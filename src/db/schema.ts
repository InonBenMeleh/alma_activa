/**
 * Database schema (Cloudflare D1 / SQLite, Drizzle ORM). Four tables:
 *
 *   customers ──< accounts   how they sign in (Google or password)
 *        ├─────── carts      their current bag
 *        └──────< orders     what they bought + how they paid
 *
 * `customers` and `accounts` are used by Better Auth: keep their JS property names
 * camelCase, and keep every `accounts` column (it writes to all of them).
 * There is no sessions table — see src/lib/auth.ts.
 *
 * Money is stored as integers in minor units (agorot): ₪189.00 → 18900.
 * Dates are stored as unix seconds.
 */
import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { CartLine } from "@/lib/cart-schema";

const createdAt = () => integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`);
const updatedAt = () =>
  integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`)
    .$onUpdate(() => new Date());

// ─── Customers (Better Auth "user" model) ────────────────────────────────────

export const customers = sqliteTable("customers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  stripeCustomerId: text("stripe_customer_id").unique(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ─── Login (Better Auth "account" model) ─────────────────────────────────────

export const accounts = sqliteTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(), // "google" | "credential"
    userId: text("user_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
    scope: text("scope"),
    password: text("password"), // hashed; only for email + password accounts
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("accounts_user_id_idx").on(t.userId)],
);

// ─── Cart ────────────────────────────────────────────────────────────────────

/** One row per customer; the whole bag is replaced on every save (one row written). */
export const carts = sqliteTable("carts", {
  customerId: text("customer_id")
    .primaryKey()
    .references(() => customers.id, { onDelete: "cascade" }),
  items: text("items", { mode: "json" }).$type<CartLine[]>().notNull(),
  updatedAt: updatedAt(),
});

// ─── Orders ──────────────────────────────────────────────────────────────────

export type OrderStatus = "pending" | "paid" | "fulfilled" | "cancelled" | "refunded";

export type PaymentStatus =
  | "pending" // checkout created, customer hasn't paid yet
  | "processing" // async method (e.g. bank debit) still clearing
  | "succeeded"
  | "failed"
  | "cancelled"
  | "expired" // checkout session timed out
  | "refunded";

/** A bag line captured when the order was placed (price frozen at that moment). */
export type OrderItem = {
  productSlug: string;
  productName: string;
  color: string;
  size: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type ShippingAddress = {
  name: string | null;
  phone: string | null;
  line1: string | null;
  line2: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
};

export const orders = sqliteTable(
  "orders",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    /** Human-friendly order number shown to customers (#1001, #1002, …). */
    number: integer("number").notNull().unique(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    status: text("status").$type<OrderStatus>().notNull().default("pending"),
    items: text("items", { mode: "json" }).$type<OrderItem[]>().notNull(),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull().default(0),
    total: integer("total").notNull(),
    shippingAddress: text("shipping_address", { mode: "json" }).$type<ShippingAddress>(),

    paymentStatus: text("payment_status").$type<PaymentStatus>().notNull().default("pending"),
    /** How the customer paid: card, apple_pay, google_pay, link, paypal, … */
    paymentMethod: text("payment_method"),
    cardBrand: text("card_brand"),
    cardLast4: text("card_last4"),
    stripeCheckoutSessionId: text("stripe_checkout_session_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id").unique(),
    receiptUrl: text("receipt_url"),
    failureMessage: text("failure_message"),
    paidAt: integer("paid_at", { mode: "timestamp" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("orders_customer_id_idx").on(t.customerId)],
);

export type Order = typeof orders.$inferSelect;
