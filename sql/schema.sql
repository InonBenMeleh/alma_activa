-- ─────────────────────────────────────────────────────────────────────────────
-- Alma Activa — PostgreSQL schema (mirrors src/db/schema.ts)
--
-- Recommended: `npm run db:push` (Drizzle creates / updates everything for you).
-- Alternative: paste this file into your database's SQL editor (Neon, Supabase…).
--
--   customers ──< orders ──< order_items
--        │           │
--        └──< payments >──┘
--
-- Money columns are integers in agorot (₪1 = 100).
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TYPE order_status AS ENUM ('pending', 'paid', 'fulfilled', 'cancelled', 'refunded');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'succeeded', 'failed', 'cancelled', 'expired', 'refunded');

-- Customers — one row per shopper (created on first Google / email sign-in by Better Auth)
CREATE TABLE customers (
  id                 text PRIMARY KEY,
  name               text NOT NULL,
  email              text NOT NULL UNIQUE,
  email_verified     boolean NOT NULL DEFAULT false,
  image              text,
  phone              text,
  stripe_customer_id text UNIQUE,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

-- Better Auth: login sessions
CREATE TABLE sessions (
  id          text PRIMARY KEY,
  token       text NOT NULL UNIQUE,
  expires_at  timestamptz NOT NULL,
  ip_address  text,
  user_agent  text,
  user_id     text NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);

-- Better Auth: linked sign-in methods (provider_id = 'google' or 'credential')
CREATE TABLE accounts (
  id                        text PRIMARY KEY,
  account_id                text NOT NULL,
  provider_id               text NOT NULL,
  user_id                   text NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  access_token              text,
  refresh_token             text,
  id_token                  text,
  access_token_expires_at   timestamptz,
  refresh_token_expires_at  timestamptz,
  scope                     text,
  password                  text,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX accounts_user_id_idx ON accounts (user_id);

-- Better Auth: one-time tokens (OAuth state, verification links)
CREATE TABLE verifications (
  id          text PRIMARY KEY,
  identifier  text NOT NULL,
  value       text NOT NULL,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verifications_identifier_idx ON verifications (identifier);

-- Orders — the shopping bag at the moment of checkout
CREATE TABLE orders (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number            integer GENERATED ALWAYS AS IDENTITY (START WITH 1001),
  customer_id       text NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
  status            order_status NOT NULL DEFAULT 'pending',
  currency          text NOT NULL DEFAULT 'ils',
  subtotal          integer NOT NULL,
  shipping          integer NOT NULL DEFAULT 0,
  total             integer NOT NULL,
  shipping_address  jsonb,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_customer_id_idx ON orders (customer_id);
CREATE INDEX orders_created_at_idx ON orders (created_at);

-- Order lines (product, colour, size, quantity — prices frozen at purchase time)
CREATE TABLE order_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_slug  text NOT NULL,
  product_name  text NOT NULL,
  color         text NOT NULL,
  size          text NOT NULL,
  unit_price    integer NOT NULL,
  quantity      integer NOT NULL,
  line_total    integer NOT NULL
);
CREATE INDEX order_items_order_id_idx ON order_items (order_id);

-- Payments — status + how the customer paid (card brand/last4, Apple Pay, Google Pay…)
CREATE TABLE payments (
  id                          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id                 text NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
  order_id                    uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  provider                    text NOT NULL DEFAULT 'stripe',
  status                      payment_status NOT NULL DEFAULT 'pending',
  method                      text,
  card_brand                  text,
  card_last4                  text,
  amount                      integer NOT NULL,
  currency                    text NOT NULL DEFAULT 'ils',
  stripe_checkout_session_id  text UNIQUE,
  stripe_payment_intent_id    text UNIQUE,
  receipt_url                 text,
  failure_message             text,
  paid_at                     timestamptz,
  created_at                  timestamptz NOT NULL DEFAULT now(),
  updated_at                  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_customer_id_idx ON payments (customer_id);
CREATE INDEX payments_order_id_idx ON payments (order_id);

-- Handy query: a customer's orders with payment status and method
-- SELECT o.number, o.status, o.total / 100.0 AS total_ils, p.status AS payment_status, p.method, p.card_brand, p.card_last4
-- FROM orders o JOIN payments p ON p.order_id = o.id
-- WHERE o.customer_id = '<customer id>' ORDER BY o.created_at DESC;
