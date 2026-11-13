"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { COLORS, productImage, productUrl, type ColorId, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { ColorSwatches } from "./color-swatches";
import styles from "./product-card.module.css";

type Props = {
  product: Product;
  initialColor?: ColorId;
  /** Heading level for the product name, so pages keep a clean outline. */
  as?: "h2" | "h3";
  sizes?: string;
};

export function ProductCard({ product, initialColor, as: Heading = "h3", sizes }: Props) {
  const offered = initialColor && product.colors.some((c) => c.id === initialColor) ? initialColor : undefined;
  const [color, setColor] = useState<ColorId>(offered ?? product.colors[0].id);
  const href = productUrl(product.slug, color);
  const colorName = COLORS[color].name;

  return (
    <article className={styles.card}>
      <Link href={href} className={styles.media} aria-label={`${product.name} — ${colorName}`}>
        <Image
          src={productImage(product.slug, color)}
          alt={`${product.name} in ${colorName}, flat lay with the Alma Activa bird logo`}
          fill
          sizes={sizes ?? "(min-width: 720px) 31vw, 100vw"}
          className={styles.image}
        />
        <Image
          src={productImage(product.slug, color, "detail")}
          alt=""
          fill
          sizes={sizes ?? "(min-width: 720px) 31vw, 100vw"}
          className={`${styles.image} ${styles.hoverImage}`}
          aria-hidden="true"
        />
        {product.isNew ? <span className={styles.badge}>New</span> : null}
        <span className={styles.chip}>{product.colors.length} colors</span>
      </Link>

      <div className={styles.meta}>
        <div className={styles.row}>
          <Heading className={styles.name}>
            <Link href={href}>{product.name}</Link>
          </Heading>
          <p className={styles.price}>{formatPrice(product.price)}</p>
        </div>
        <div className={styles.row}>
          <p className={styles.category}>
            {product.category} · <span className={styles.colorName}>{colorName}</span>
          </p>
          <ColorSwatches colors={product.colors} value={color} onChange={setColor} size="sm" label={`${product.name} color`} />
        </div>
      </div>
    </article>
  );
}
