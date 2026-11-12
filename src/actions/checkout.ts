"use server";

import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { z } from "zod";
import { db } from "@/db";
import { customers, orderItems, orders, payments } from "@/db/schema";
import { COLORS, COLOR_IDS, SIZES, getProduct, productImage } from "@/lib/catalog";
import { shippingFor } from "@/lib/money";
import { getSession } from "@/lib/session";
import { absoluteUrl, getSiteUrl } from "@/lib/site";
import { getStripe } from "@/lib/stripe";

const cartSchema = z
  .array(
    z.object({
      slug: z.string().min(1).max(80),
      color: z.enum(COLOR_IDS),
      size: z.enum(SIZES),
      quantity: z.number().int().min(1).max(10),
    }),
  )
  .min(1)
  .max(30);

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; reason: "auth" | "invalid" | "config" | "stripe"; message: string };

type Line = {
  slug: string;
  name: string;
  color: (typeof COLOR_IDS)[number];
  size: (typeof SIZES)[number];
  unitPrice: number;
  quantity: number;
};

/**
 * Creates a pending order (with the bag's lines) + a pending payment row, then a
 * Stripe Checkout Session priced from the server-side catalog. The webhook later
 * marks the payment as succeeded/failed and records how the customer paid.
 */
export async function startCheckout(input: unknown): Promise<CheckoutResult> {
  const session = await getSession();
  if (!session) return { ok: false, reason: "auth", message: "Please sign in to check out." };

  const parsed = cartSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid", message: "Your bag contains an item we couldn't read." };

  // Re-price every line from the catalog and merge duplicates.
  const lines = new Map<string, Line>();
  for (const item of parsed.data) {
    const product = getProduct(item.slug);
    if (!product || !product.colors.some((c) => c.id === item.color) || !product.sizes.includes(item.size)) {
      return { ok: false, reason: "invalid", message: "One of the items in your bag is no longer available." };
    }
    const key = `${item.slug}:${item.color}:${item.size}`;
    const existing = lines.get(key);
    lines.set(key, {
      slug: product.slug,
      name: product.name,
      color: item.color,
      size: item.size,
      unitPrice: product.price,
      quantity: Math.min((existing?.quantity ?? 0) + item.quantity, 10),
    });
  }
  const items = [...lines.values()];
  const subtotal = items.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const stripe = getStripe();
  if (!stripe) {
    return { ok: false, reason: "config", message: "Payments aren't set up yet — add STRIPE_SECRET_KEY to the environment." };
  }

  const customerId = session.user.id;

  // 1) Save the order, its lines and a pending payment in one transaction.
  const { order, payment } = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({ customerId, status: "pending", currency: "ils", subtotal, shipping, total })
      .returning();
    await tx.insert(orderItems).values(
      items.map((l) => ({
        orderId: order.id,
        productSlug: l.slug,
        productName: l.name,
        color: l.color,
        size: l.size,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
        lineTotal: l.unitPrice * l.quantity,
      })),
    );
    const [payment] = await tx
      .insert(payments)
      .values({ customerId, orderId: order.id, provider: "stripe", status: "pending", amount: total, currency: "ils" })
      .returning();
    return { order, payment };
  });

  try {
    const stripeCustomerId = await ensureStripeCustomer(stripe, session.user);
    const imagesAllowed = getSiteUrl().startsWith("https://");

    const params: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      customer: stripeCustomerId,
      client_reference_id: order.id,
      line_items: items.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: "ils",
          unit_amount: l.unitPrice,
          product_data: {
            name: l.name,
            description: `${COLORS[l.color].name} · Size ${l.size}`,
            ...(imagesAllowed ? { images: [absoluteUrl(productImage(l.slug, l.color))] } : {}),
            metadata: { slug: l.slug, color: l.color, size: l.size },
          },
        },
      })),
      shipping_address_collection: { allowed_countries: ["IL"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shipping === 0 ? "Free shipping" : "Standard shipping",
            fixed_amount: { amount: shipping, currency: "ils" },
            delivery_estimate: {
              minimum: { unit: "business_day", value: 2 },
              maximum: { unit: "business_day", value: 5 },
            },
          },
        },
      ],
      phone_number_collection: { enabled: true },
      customer_update: { address: "auto", shipping: "auto", name: "auto" },
      metadata: { orderId: order.id, paymentId: payment.id, customerId },
      payment_intent_data: { metadata: { orderId: order.id, paymentId: payment.id, customerId } },
      success_url: `${getSiteUrl()}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getSiteUrl()}/cart?checkout=cancelled`,
    };

    const checkout = await stripe.checkout.sessions.create(params, { idempotencyKey: `checkout_${payment.id}` });
    await db.update(payments).set({ stripeCheckoutSessionId: checkout.id }).where(eq(payments.id, payment.id));

    if (!checkout.url) throw new Error("Stripe did not return a checkout URL");
    return { ok: true, url: checkout.url };
  } catch (error) {
    console.error("[alma-activa] Stripe checkout failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    await db.update(payments).set({ status: "failed", failureMessage: message }).where(eq(payments.id, payment.id));
    await db.update(orders).set({ status: "cancelled" }).where(eq(orders.id, order.id));
    return { ok: false, reason: "stripe", message: "We couldn't start the payment. Please try again in a moment." };
  }
}

/** Reuses (or creates) the Stripe Customer for this shopper and stores its id on `customers`. */
async function ensureStripeCustomer(stripe: Stripe, user: { id: string; email: string; name: string }): Promise<string> {
  const [row] = await db
    .select({ stripeCustomerId: customers.stripeCustomerId })
    .from(customers)
    .where(eq(customers.id, user.id))
    .limit(1);

  if (row?.stripeCustomerId) {
    try {
      const existing = await stripe.customers.retrieve(row.stripeCustomerId);
      if (!("deleted" in existing && existing.deleted)) return existing.id;
    } catch {
      // Not found (e.g. switched from test to live keys) — create a fresh one below.
    }
  }

  const created = await stripe.customers.create({
    email: user.email,
    name: user.name || undefined,
    metadata: { customerId: user.id },
  });
  await db.update(customers).set({ stripeCustomerId: created.id }).where(eq(customers.id, user.id));
  return created.id;
}
