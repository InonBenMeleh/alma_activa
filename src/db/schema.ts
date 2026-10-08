/**
 * Database schema (PostgreSQL, Drizzle ORM).
 *
 *   customers ──< orders ──< order_items
 *        │           │
 *        └──< payments >──┘
 *
 * `customers`, `sessions`, `accounts` and `verifications` are the Better Auth tables
 * (Google sign-in creates the customer row). JS property names must stay camelCase —
 * Better Auth maps its fields to them — while the SQL columns are snake_case.
 *
 * Money is stored as integers in minor units (agorot): ₪189.00 → 18900.
 */
import { relations } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ─── Customers (Better Auth "user" model) ────────────────────────────────────

export const customers = pgTable("customers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  phone: text("phone"),
  stripeCustomerId: text("stripe_customer_id").unique(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

export const accounts = pgTable(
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
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"), // hashed; only for email + password accounts
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("accounts_user_id_idx").on(t.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verifications_identifier_idx").on(t.identifier)],
);

// ─── Orders ──────────────────────────────────────────────────────────────────

export const orderStatus = pgEnum("order_status", ["pending", "paid", "fulfilled", "cancelled", "refunded"]);

export type ShippingAddress = {
  name: string | null;
  phone: string | null;
  line1: string | null;
  line2: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
};

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Human-friendly order number shown to customers (#1001, #1002, …). */
    number: integer("number").generatedAlwaysAsIdentity({ startWith: 1001 }),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    status: orderStatus("status").notNull().default("pending"),
    currency: text("currency").notNull().default("ils"),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull().default(0),
    total: integer("total").notNull(),
    shippingAddress: jsonb("shipping_address").$type<ShippingAddress>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("orders_customer_id_idx").on(t.customerId), index("orders_created_at_idx").on(t.createdAt)],
);

/** The shopping-cart lines captured when the order was placed (prices frozen at that moment). */
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productSlug: text("product_slug").notNull(),
    productName: text("product_name").notNull(),
    color: text("color").notNull(),
    size: text("size").notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotal: integer("line_total").notNull(),
  },
  (t) => [index("order_items_order_id_idx").on(t.orderId)],
);

// ─── Payments ────────────────────────────────────────────────────────────────

export const paymentStatus = pgEnum("payment_status", [
  "pending", // checkout created, customer hasn't paid yet
  "processing", // async method (e.g. bank debit) still clearing
  "succeeded",
  "failed",
  "cancelled",
  "expired", // checkout session timed out
  "refunded",
]);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    provider: text("provider").notNull().default("stripe"),
    status: paymentStatus("status").notNull().default("pending"),
    /** How the customer paid: card, apple_pay, google_pay, link, paypal, … */
    method: text("method"),
    cardBrand: text("card_brand"),
    cardLast4: text("card_last4"),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull().default("ils"),
    stripeCheckoutSessionId: text("stripe_checkout_session_id").unique(),
    stripePaymentIntentId: text("stripe_payment_intent_id").unique(),
    receiptUrl: text("receipt_url"),
    failureMessage: text("failure_message"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("payments_customer_id_idx").on(t.customerId), index("payments_order_id_idx").on(t.orderId)],
);

// ─── Relations (for db.query.* with nested `with`) ───────────────────────────

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
  payments: many(payments),
  sessions: many(sessions),
  accounts: many(accounts),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  customer: one(customers, { fields: [sessions.userId], references: [customers.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  customer: one(customers, { fields: [accounts.userId], references: [customers.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, { fields: [orders.customerId], references: [customers.id] }),
  items: many(orderItems),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  customer: one(customers, { fields: [payments.customerId], references: [customers.id] }),
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export type Customer = typeof customers.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type OrderStatus = (typeof orderStatus.enumValues)[number];
export type PaymentStatus = (typeof paymentStatus.enumValues)[number];
