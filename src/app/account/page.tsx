import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { OrderCard } from "@/components/orders/order-card";
import { getOrdersForCustomer } from "@/lib/orders";
import { getSession } from "@/lib/session";
import styles from "./account.module.css";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/account");

  const { user } = session;
  const orders = await getOrdersForCustomer(user.id).catch((error: unknown) => {
    console.error("[alma-activa] Could not load orders", error);
    return null;
  });
  const initials = (user.name || user.email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="container section" style={{ paddingTop: 32 }}>
      <header className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <div className={styles.who}>
          <p className="eyebrow">My account</p>
          <h1 className={styles.name}>Hi, {user.name?.split(" ")[0] || "there"}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <SignOutButton className="btn btn-outline" />
      </header>

      <section aria-labelledby="orders-title" className={styles.orders}>
        <h2 id="orders-title" className={styles.sectionTitle}>
          Orders
        </h2>
        {orders === null ? (
          <p className="notice notice-error">We couldn&apos;t load your orders right now. Please refresh in a moment.</p>
        ) : orders.length === 0 ? (
          <div className={styles.empty}>
            <p>No orders yet — your first set is waiting.</p>
            <Link href="/shop" className="btn btn-primary">
              Shop the collection
            </Link>
          </div>
        ) : (
          <ul className={styles.list}>
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
