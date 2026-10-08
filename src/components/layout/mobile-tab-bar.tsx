"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { BagIcon, HomeIcon, ShopIcon, UserIcon } from "@/components/ui/icons";
import { CartCount } from "./cart-link";
import styles from "./mobile-tab-bar.module.css";

type Tab = {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number }>;
  match: (path: string) => boolean;
};

const TABS: Tab[] = [
  { href: "/", label: "Home", Icon: HomeIcon, match: (p) => p === "/" },
  { href: "/shop", label: "Shop", Icon: ShopIcon, match: (p) => p.startsWith("/shop") || p.startsWith("/products") },
  { href: "/cart", label: "Bag", Icon: BagIcon, match: (p) => p.startsWith("/cart") || p.startsWith("/checkout") },
  { href: "/account", label: "Account", Icon: UserIcon, match: (p) => p.startsWith("/account") || p.startsWith("/login") },
];

/** App-style bottom navigation for phones (hidden from 900px up). */
export function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  return (
    <nav className={styles.bar} aria-label="Main">
      {TABS.map(({ href, label, Icon, match }) => {
        const active = match(pathname);
        return (
          <Link key={href} href={href} className={styles.tab} aria-current={active ? "page" : undefined} data-active={active || undefined}>
            <span className={styles.iconWrap}>
              <Icon size={23} />
              {href === "/cart" ? <CartCount /> : null}
            </span>
            <span className={styles.label}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
