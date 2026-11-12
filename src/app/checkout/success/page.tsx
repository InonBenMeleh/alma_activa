import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ClearCart } from "@/components/cart/clear-cart";
import { CheckIcon } from "@/components/ui/icons";
import { OrderCard } from "@/components/orders/order-card";
import { getOrderForCustomer, syncCheckoutSession } from "@/lib/orders";
import { getSession } from "@/lib/session";
import styles from "./success.module.css";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : null;

  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(sessionId ? `/checkout/success?session_id=${sessionId}` : "/account")}`);

  // Pull the latest status from Stripe right away (the webhook does the same in the background).
  let orderId: string | null = null;
  if (sessionId) {
    try {
      orderId = await syncCheckoutSession(sessionId, session.user.id);
    } catch (error) {
      console.error("[alma-activa] Could not sync checkout session", error);
    }
  }
  const order = orderId ? await getOrderForCustomer(orderId, session.user.id) : null;
  const paid = order?.payments[0]?.status === "succeeded";
  const firstName = session.user.name?.split(" ")[0];

  return (
    <div className={`container section ${styles.page}`}>
      <ClearCart />
      <div className={styles.hero}>
        <span className={styles.check}>
          <CheckIcon size={30} />
        </span>
        <p className="eyebrow">{paid ? "Payment received" : "Order placed"}</p>
        <h1 className="page-title">Thank you{firstName ? `, ${firstName}` : ""}!</h1>
        <p className={styles.lede}>
          {order
            ? paid
              ? `Order #${order.number} is confirmed. We'll email you as soon as it ships.`
              : `Order #${order.number} is being confirmed with your bank — this usually takes a moment.`
            : "Your order is being confirmed. You'll find it in your account in a moment."}
        </p>
      </div>

      {order ? (
        <div className={styles.order}>
          <OrderCard order={order} />
        </div>
      ) : null}

      <div className={styles.actions}>
        <Link href="/account" className="btn btn-primary">
          View my orders
        </Link>
        <Link href="/shop" className="btn btn-outline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
