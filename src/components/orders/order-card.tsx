import Image from "next/image";
import Link from "next/link";
import type { Order, OrderStatus, PaymentStatus } from "@/db/schema";
import { COLORS, isColorId, productImage, productUrl } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { describePaymentMethod } from "@/lib/stripe";
import styles from "./order-card.module.css";

const ORDER_LABEL: Record<OrderStatus, { text: string; tone: string }> = {
  pending: { text: "Awaiting payment", tone: "badge-warning" },
  paid: { text: "Paid", tone: "badge-success" },
  fulfilled: { text: "Shipped", tone: "badge-success" },
  cancelled: { text: "Cancelled", tone: "" },
  refunded: { text: "Refunded", tone: "" },
};

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: "Not paid yet",
  processing: "Processing",
  succeeded: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
  expired: "Checkout expired",
  refunded: "Refunded",
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jerusalem" });

export function OrderCard({ order }: { order: Order }) {
  const method = describePaymentMethod({ ...order, method: order.paymentMethod });
  const status = ORDER_LABEL[order.status];

  return (
    <article className={styles.card}>
      <header className={styles.head}>
        <div>
          <h3 className={styles.number}>Order #{order.number}</h3>
          <p className={styles.date}>{dateFormat.format(order.createdAt)}</p>
        </div>
        <span className={`badge ${status.tone}`}>{status.text}</span>
      </header>

      <ul className={styles.items}>
        {order.items.map((item) => {
          const color = isColorId(item.color) ? item.color : "black";
          return (
            <li key={`${item.productSlug}-${item.color}-${item.size}`} className={styles.item}>
              <Link href={productUrl(item.productSlug, color)} className={styles.thumb}>
                <Image src={productImage(item.productSlug, color)} alt="" fill sizes="64px" />
              </Link>
              <div className={styles.itemText}>
                <p className={styles.itemName}>{item.productName}</p>
                <p className={styles.itemMeta}>
                  {COLORS[color].name} · {item.size} · Qty {item.quantity}
                </p>
              </div>
              <p className={styles.itemPrice}>{formatPrice(item.lineTotal)}</p>
            </li>
          );
        })}
      </ul>

      <footer className={styles.foot}>
        <dl className={styles.facts}>
          <div>
            <dt>Payment</dt>
            <dd>
              {PAYMENT_LABEL[order.paymentStatus]}
              {method ? ` · ${method}` : ""}
            </dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd className={styles.total}>{formatPrice(order.total)}</dd>
          </div>
        </dl>
        {order.receiptUrl ? (
          <a href={order.receiptUrl} className="link-arrow" target="_blank" rel="noreferrer">
            Receipt
          </a>
        ) : null}
      </footer>
    </article>
  );
}
