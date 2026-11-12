import Link from "next/link";
import { Logotype } from "@/components/brand/logo";
import { UserIcon } from "@/components/ui/icons";
import { CartLink } from "./cart-link";
import styles from "./site-header.module.css";

const NAV = [
  { href: "/shop", label: "Shop all" },
  { href: "/products/wave-sports-bra", label: "Sports bra" },
  { href: "/products/flow-leggings", label: "Leggings" },
  { href: "/products/tide-biker-shorts", label: "Biker shorts" },
];

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <nav aria-label="Primary" className={styles.nav}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navLink}>
              {item.label}
            </Link>
          ))}
        </nav>

        <Link href="/" className={styles.logo} aria-label="Alma Activa home">
          <Logotype className={styles.logotype} title="Alma Activa" />
        </Link>

        <div className={styles.actions}>
          <Link href="/account" className={styles.iconLink} aria-label="Account">
            <UserIcon />
          </Link>
          <CartLink className={styles.iconLink} />
        </div>
      </div>
    </header>
  );
}
