import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Lazily created Stripe client; null until STRIPE_SECRET_KEY is configured. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.endsWith("xxx")) return null;
  client ??= new Stripe(key, {
    appInfo: { name: "Alma Activa Storefront", version: "0.1.0" },
    maxNetworkRetries: 2,
  });
  return client;
}

/** Human label for how a payment was made, e.g. "Visa •••• 4242", "Apple Pay". */
export function describePaymentMethod(p: { method: string | null; cardBrand: string | null; cardLast4: string | null }): string | null {
  const walletNames: Record<string, string> = {
    apple_pay: "Apple Pay",
    google_pay: "Google Pay",
    link: "Link",
    samsung_pay: "Samsung Pay",
    paypal: "PayPal",
    klarna: "Klarna",
    amazon_pay: "Amazon Pay",
  };
  const brandNames: Record<string, string> = {
    visa: "Visa",
    mastercard: "Mastercard",
    amex: "American Express",
    discover: "Discover",
    diners: "Diners Club",
    jcb: "JCB",
    unionpay: "UnionPay",
    isracard: "Isracard",
  };
  const card = p.cardBrand ? `${brandNames[p.cardBrand] ?? p.cardBrand}${p.cardLast4 ? ` •••• ${p.cardLast4}` : ""}` : null;
  if (p.method && walletNames[p.method]) return card ? `${walletNames[p.method]} (${card})` : walletNames[p.method];
  if (p.method === "card") return card ?? "Card";
  if (p.method) return p.method.replace(/_/g, " ");
  return card;
}
