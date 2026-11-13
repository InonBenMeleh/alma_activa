"use client";

import { useState } from "react";
import { COLOR_IDS, COLORS, type ColorId, type Product } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import styles from "./product-grid.module.css";

/** Shop grid with a colour filter that recolours every product at once. */
export function ShopGrid({ products }: { products: Product[] }) {
  const [color, setColor] = useState<ColorId | null>(null);

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Show products in">
        <button type="button" className={styles.filter} aria-pressed={color === null} onClick={() => setColor(null)}>
          All colors
        </button>
        {COLOR_IDS.map((id) => (
          <button key={id} type="button" className={styles.filter} aria-pressed={color === id} onClick={() => setColor(id)}>
            <span className={styles.filterDot} style={{ backgroundColor: COLORS[id].hex }} />
            {COLORS[id].name}
          </button>
        ))}
      </div>

      <ul className={styles.grid}>
        {products
          .filter((product) => !color || product.colors.some((c) => c.id === color))
          .map((product) => (
            <li key={`${product.slug}-${color ?? "all"}`}>
              <ProductCard product={product} initialColor={color ?? undefined} as="h2" />
            </li>
          ))}
      </ul>
    </>
  );
}
