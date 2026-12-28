"use client";

import { useState } from "react";
import { COLOR_IDS, COLORS, SHOP_TYPES, inShopType, type ColorId, type Product } from "@/lib/catalog";
import { useUrlParam } from "@/lib/use-url-param";
import { ProductCard } from "./product-card";
import styles from "./product-grid.module.css";

/** Shop grid with a type filter (tops, leggings, shorts & pants) and a colour filter that recolours every piece. */
export function ShopGrid({ products }: { products: Product[] }) {
  const urlType = useUrlParam("type");
  const [pickedType, setPickedType] = useState<string | null | undefined>(undefined);
  const type = pickedType === undefined ? urlType : pickedType;
  const [color, setColor] = useState<ColorId | null>(null);

  const selectType = (next: string | null) => {
    setPickedType(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("type", next);
    else url.searchParams.delete("type");
    window.history.replaceState(window.history.state, "", url);
  };

  const visible = products.filter((p) => inShopType(p, type) && (!color || p.colors.some((c) => c.id === color)));

  return (
    <>
      <div className={`${styles.filters} ${styles.filtersTight}`} role="group" aria-label="Show">
        <button type="button" className={styles.filter} aria-pressed={!type} onClick={() => selectType(null)}>
          Everything
        </button>
        {SHOP_TYPES.map((t) => (
          <button key={t.id} type="button" className={styles.filter} aria-pressed={type === t.id} onClick={() => selectType(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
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
        {visible.map((product) => (
          <li key={`${product.slug}-${color ?? "all"}`}>
            <ProductCard product={product} initialColor={color ?? undefined} as="h2" />
          </li>
        ))}
      </ul>
    </>
  );
}
