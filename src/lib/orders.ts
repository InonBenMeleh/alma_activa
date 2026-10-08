import "server-only";
import { and, desc, eq } from "drizzle-orm";
import type Stripe from "stripe";
import { db } from "@/db";
import { orders, payments, type OrderStatus, type PaymentStatus, type ShippingAddress } from "@/db/schema";
import { getStripe } from "@/lib/stripe";

/**
 * Keeps our `orders` / `payments` rows in step with Stripe.
 * Called by the webhook (source of truth) and by the success page (instant feedback),
 * so every update here is idempotent and never moves a payment "backwards".
 */

const STATUS_RANK: Record<PaymentStatus, number> = {
  pending: 0,
  processing: 1,
  cancelled: 2,
  expired: 2,
  failed: 2,
  succeeded: 3,
  refunded: 4,
};

const ORDER_STATUS_FOR: Record<PaymentStatus, OrderStatus> = {
  pending: "pending",
  processing: "pending",
  succeeded: "paid",
  failed: "pending",
  cancelled: "cancelled",
  expired: "cancelled",
  refunded: "refunded",
};

type Address = {
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  postal_code?: string | null;
  state?: string | null;
  country?: string | null;
};

type LooseSession = {
  collected_information?: { shipping_details?: { name?: string | null; address?: Address | null } | null } | null;
  shipping_details?: { name?: string | null; address?: Address | null } | null;
  customer_details?: { name?: string | null; phone?: string | null; address?: Address | null } | null;
};

/** Shipping address from a Checkout Session (works across Stripe API versions). */
function extractShipping(session: Stripe.Checkout.Session): ShippingAddress | null {
  const s = session as unknown as LooseSession;
  const shipping = s.collected_information?.shipping_details ?? s.shipping_details ?? null;
  const address = shipping?.address ?? s.customer_details?.address ?? null;
  if (!address) return null;
  return {
    name: shipping?.name ?? s.customer_details?.name ?? null,
    phone: s.customer_details?.phone ?? null,
    line1: address.line1 ?? null,
    line2: address.line2 ?? null,
    city: address.city ?? null,
    postalCode: address.postal_code ?? null,
    country: address.country ?? null,
  };
}

/** How the customer paid, read from the PaymentIntent's latest charge. */
function extractMethod(pi: Stripe.PaymentIntent | null) {
  if (!pi) return null;
  const charge = typeof pi.latest_charge === "object" && pi.latest_charge ? pi.latest_charge : null;
  const details = charge?.payment_method_details ?? null;
  const pm = typeof pi.payment_method === "object" && pi.payment_method ? pi.payment_method : null;

  let method: string | null = details?.type ?? pm?.type ?? null;
  let cardBrand: string | null = null;
  let cardLast4: string | null = null;

  const card = details?.card ?? null;
  if (card) {
    cardBrand = card.brand ?? null;
    cardLast4 = card.last4 ?? null;
    // Apple Pay / Google Pay / Link arrive as card payments with a wallet attached.
    if (card.wallet?.type) method = card.wallet.type;
  } else if (pm?.card) {
    cardBrand = pm.card.brand ?? null;
    cardLast4 = pm.card.last4 ?? null;
    if (pm.card.wallet?.type) method = pm.card.wallet.type;
  }

  return {
    paymentIntentId: pi.id,
    method,
    cardBrand,
    cardLast4,
    receiptUrl: charge?.receipt_url ?? null,
    failureMessage: pi.last_payment_error?.message ?? null,
  };
}

function statusFromSession(session: Stripe.Checkout.Session, eventType?: string): PaymentStatus {
  if (eventType === "checkout.session.async_payment_failed") return "failed";
  if (eventType === "checkout.session.expired" || session.status === "expired") return "expired";
  if (session.payment_status === "paid" || session.payment_status === "no_payment_required") return "succeeded";
  if (session.status === "complete") return "processing"; // completed, but funds still clearing
  return "pending";
}

/**
 * Applies a Checkout Session to our database. Returns the order id it touched,
 * or null if the session wasn't created by this store.
 */
export async function applyCheckoutSession(session: Stripe.Checkout.Session, eventType?: string): Promise<string | null> {
  const orderId = session.metadata?.orderId ?? session.client_reference_id ?? null;
  if (!orderId) return null;

  const [payment] = await db
    .select()
    .from(payments)
    .where(
      session.metadata?.paymentId
        ? eq(payments.id, session.metadata.paymentId)
        : eq(payments.stripeCheckoutSessionId, session.id),
    )
    .limit(1);
  if (!payment || payment.orderId !== orderId) return null;

  const next = statusFromSession(session, eventType);
  const status = STATUS_RANK[next] >= STATUS_RANK[payment.status] ? next : payment.status;

  // Load payment-method details once the customer has actually paid (or tried to).
  let method: ReturnType<typeof extractMethod> = null;
  const stripe = getStripe();
  const piRef = session.payment_intent;
  if (stripe && piRef && (status === "succeeded" || status === "processing" || status === "failed")) {
    const pi =
      typeof piRef === "string"
        ? await stripe.paymentIntents.retrieve(piRef, { expand: ["latest_charge", "payment_method"] })
        : piRef;
    method = extractMethod(pi);
  }

  const shippingAddress = extractShipping(session);

  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({
        status,
        stripeCheckoutSessionId: session.id,
        ...(method
          ? {
              stripePaymentIntentId: method.paymentIntentId,
              method: method.method,
              cardBrand: method.cardBrand,
              cardLast4: method.cardLast4,
              receiptUrl: method.receiptUrl,
              failureMessage: status === "failed" ? method.failureMessage : null,
            }
          : {}),
        ...(status === "succeeded" && !payment.paidAt ? { paidAt: new Date() } : {}),
      })
      .where(eq(payments.id, payment.id));

    await tx
      .update(orders)
      .set({
        status: ORDER_STATUS_FOR[status],
        ...(shippingAddress ? { shippingAddress } : {}),
      })
      .where(and(eq(orders.id, orderId), eq(orders.customerId, payment.customerId)));
  });

  return orderId;
}

/** Re-reads a Checkout Session from Stripe and applies it (used by the success page). */
export async function syncCheckoutSession(sessionId: string, customerId: string): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe || !sessionId.startsWith("cs_")) return null;
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent.latest_charge", "payment_intent.payment_method"],
  });
  if (session.metadata?.customerId !== customerId) return null;
  return applyCheckoutSession(session);
}

/** Marks a payment (and its order, when fully refunded) as refunded. */
export async function applyRefund(paymentIntentId: string, fullyRefunded: boolean) {
  const [payment] = await db.select().from(payments).where(eq(payments.stripePaymentIntentId, paymentIntentId)).limit(1);
  if (!payment || !fullyRefunded) return;
  await db.transaction(async (tx) => {
    await tx.update(payments).set({ status: "refunded" }).where(eq(payments.id, payment.id));
    await tx.update(orders).set({ status: "refunded" }).where(eq(orders.id, payment.orderId));
  });
}

/** A customer's order history, newest first, with items and payment attempts. */
export async function getOrdersForCustomer(customerId: string) {
  return db.query.orders.findMany({
    where: eq(orders.customerId, customerId),
    orderBy: [desc(orders.createdAt)],
    with: {
      items: true,
      payments: { orderBy: [desc(payments.createdAt)] },
    },
    limit: 50,
  });
}

export async function getOrderForCustomer(orderId: string, customerId: string) {
  return db.query.orders.findFirst({
    where: and(eq(orders.id, orderId), eq(orders.customerId, customerId)),
    with: {
      items: true,
      payments: { orderBy: [desc(payments.createdAt)] },
    },
  });
}

export type OrderWithDetails = NonNullable<Awaited<ReturnType<typeof getOrderForCustomer>>>;
