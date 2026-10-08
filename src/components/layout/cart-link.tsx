"use client";

import Link from "next/link";
import { BagIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart";
import styles from "./cart-link.module.css";

export function CartLink({ className }: { className?: string }) {
  const { count } = useCart();
  return (
    <Link href="/cart" className={className} aria-label={count ? `Bag, ${count} item${count === 1 ? "" : "s"}` : "Bag"}>
      <BagIcon />
      {count > 0 ? <span className={styles.count}>{count > 9 ? "9+" : count}</span> : null}
    </Link>
  );
}

/** Small count bubble used by the mobile tab bar. */
export function CartCount() {
  const { count } = useCart();
  return count > 0 ? <span className={styles.count}>{count > 9 ? "9+" : count}</span> : null;
}
