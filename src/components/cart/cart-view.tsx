"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { startCheckout } from "@/actions/checkout";
import { BagIcon, CloseIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import { authClient } from "@/lib/auth-client";
import { MAX_QUANTITY, cartStore, useCart, useIsClient } from "@/lib/cart";
import { COLORS, getProduct, productImage, productUrl } from "@/lib/catalog";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/money";
import { useUrlParam } from "@/lib/use-url-param";
import styles from "./cart-view.module.css";

export function CartView() {
  const isClient = useIsClient();
  const { items, count, subtotal, shipping, total } = useCart();
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const notice = useUrlParam("checkout") === "cancelled" ? "Checkout was cancelled — your bag is saved." : null;

  if (!isClient) {
    return <div className={styles.skeleton} aria-busy="true" aria-label="Loading your bag" />;
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon}>
          <BagIcon size={28} />
        </span>
        <h2>Your bag is empty</h2>
        <p className="muted">Ten pieces, four colors — find your set.</p>
        <Link href="/shop" className="btn btn-primary">
          Shop the collection
        </Link>
        {notice ? <p className="notice">{notice}</p> : null}
      </div>
    );
  }

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  const checkout = () => {
    setError(null);
    if (!session) {
      router.push("/login?next=/cart");
      return;
    }
    startTransition(async () => {
      const result = await startCheckout(items);
      if (result.ok) {
        window.location.assign(result.url);
        return;
      }
      if (result.reason === "auth") {
        router.push("/login?next=/cart");
        return;
      }
      setError(result.message);
    });
  };

  return (
    <div className={styles.layout}>
      <section aria-labelledby="bag-items">
        <h2 id="bag-items" className="visually-hidden">
          Items in your bag
        </h2>
        {notice ? <p className="notice">{notice}</p> : null}
        <ul className={styles.items}>
          {items.map((item) => {
            const product = getProduct(item.slug);
            if (!product) return null;
            const line = { slug: item.slug, color: item.color, size: item.size };
            return (
              <li key={`${item.slug}-${item.color}-${item.size}`} className={styles.item}>
                <Link href={productUrl(item.slug, item.color)} className={styles.thumb}>
                  <Image src={productImage(item.slug, item.color)} alt={`${product.name} in ${COLORS[item.color].name}`} fill sizes="120px" />
                </Link>
                <div className={styles.itemBody}>
                  <div className={styles.itemTop}>
                    <div>
                      <Link href={productUrl(item.slug, item.color)} className={styles.itemName}>
                        {product.name}
                      </Link>
                      <p className={styles.itemMeta}>
                        {COLORS[item.color].name} · Size {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => cartStore.remove(line)}
                      aria-label={`Remove ${product.name} (${COLORS[item.color].name}, ${item.size}) from bag`}
                    >
                      <CloseIcon size={18} />
                    </button>
                  </div>
                  <div className={styles.itemBottom}>
                    <div className={styles.qty} role="group" aria-label="Quantity">
                      <button
                        type="button"
                        onClick={() => cartStore.setQuantity(line, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <MinusIcon size={16} />
                      </button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => cartStore.setQuantity(line, item.quantity + 1)}
                        aria-label="Increase quantity"
                        disabled={item.quantity >= MAX_QUANTITY}
                      >
                        <PlusIcon size={16} />
                      </button>
                    </div>
                    <p className={styles.linePrice}>{formatPrice(product.price * item.quantity)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className={styles.summary} aria-labelledby="bag-summary">
        <h2 id="bag-summary" className={styles.summaryTitle}>
          Order summary
        </h2>
        {remaining > 0 ? (
          <div className={styles.progress}>
            <p>
              You&apos;re <strong>{formatPrice(remaining)}</strong> away from free shipping
            </p>
            <span className={styles.progressTrack}>
              <span style={{ width: `${Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)}%` }} />
            </span>
          </div>
        ) : (
          <p className="notice notice-success">You&apos;ve unlocked free shipping.</p>
        )}
        <dl className={styles.totals}>
          <div>
            <dt>
              Subtotal ({count} item{count === 1 ? "" : "s"})
            </dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
          </div>
          <div className={styles.total}>
            <dt>Total</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        <p className={styles.vat}>Prices include VAT. Shipping within Israel, 2–5 business days.</p>

        {error ? (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        ) : null}

        <button type="button" className="btn btn-primary btn-block" onClick={checkout} disabled={pending || sessionLoading} data-needs-launch>
          {pending ? "Opening secure checkout…" : session ? "Checkout" : "Sign in to checkout"}
        </button>
        <p className={styles.secure}>
          {session ? (
            <>
              Signed in as <strong>{session.user.email}</strong>
            </>
          ) : (
            "Sign in with Google to save your order history."
          )}
        </p>
        <p className={styles.secure}>Payments are processed securely by Stripe — cards, Apple Pay and Google Pay.</p>
      </aside>
    </div>
  );
}
