import Link from "next/link";
import { Logotype } from "@/components/brand/logo";
import { products } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <Logotype className={styles.logotype} />
          <p className={styles.tagline}>Minimal, second-skin activewear. Designed to move like water.</p>
        </div>

        <nav aria-label="Shop" className={styles.col}>
          <p className={styles.heading}>Shop</p>
          <Link href="/shop">All products</Link>
          {products.map((p) => (
            <Link key={p.slug} href={`/products/${p.slug}`}>
              {p.name}
            </Link>
          ))}
        </nav>

        <nav aria-label="Help" className={styles.col}>
          <p className={styles.heading}>Help</p>
          <Link href="/account">My orders</Link>
          <Link href="/cart">Bag</Link>
          <a href={`mailto:${siteConfig.email}`}>Contact us</a>
        </nav>

        <div className={styles.col}>
          <p className={styles.heading}>Good to know</p>
          <p>Free shipping in Israel over ₪350</p>
          <p>30-day free returns</p>
          <p>Secure checkout by Stripe</p>
        </div>
      </div>
      <div className={`container ${styles.legal}`}>
        <p>
          © {year} {siteConfig.legalName}. All rights reserved.
        </p>
        <p>Prices in ₪ include VAT.</p>
      </div>
    </footer>
  );
}
