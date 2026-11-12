import type Stripe from "stripe";
import { applyCheckoutSession, applyRefund } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe webhook: the source of truth for payment status.
 * Subscribe the endpoint to:
 *   checkout.session.completed, checkout.session.async_payment_succeeded,
 *   checkout.session.async_payment_failed, checkout.session.expired, charge.refunded
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return Response.json({ error: "Stripe is not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    const payload = await request.text(); // raw body — required for signature verification
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (error) {
    console.warn("[alma-activa] Rejected webhook with an invalid signature", error);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
      case "checkout.session.async_payment_failed":
      case "checkout.session.expired": {
        await applyCheckoutSession(event.data.object as Stripe.Checkout.Session, event.type);
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        if (paymentIntentId) await applyRefund(paymentIntentId, charge.amount_refunded >= charge.amount);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error(`[alma-activa] Failed to handle ${event.type}`, error);
    return Response.json({ error: "Handler failed" }, { status: 500 }); // Stripe will retry
  }

  return Response.json({ received: true });
}
