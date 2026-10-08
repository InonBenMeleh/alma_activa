import type { Product } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import styles from "./product-grid.module.css";

export function ProductGrid({ products, as = "h3" }: { products: Product[]; as?: "h2" | "h3" }) {
  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} as={as} />
        </li>
      ))}
    </ul>
  );
}
