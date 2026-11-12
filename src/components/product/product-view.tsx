"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ReturnIcon, TruckIcon } from "@/components/ui/icons";
import { showToast } from "@/components/ui/toast";
import { cartStore } from "@/lib/cart";
import { COLORS, isColorId, productImage, type ColorId, type Product, type Size } from "@/lib/catalog";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/money";
import { useUrlParam } from "@/lib/use-url-param";
import { ColorSwatches } from "./color-swatches";
import { SizePicker } from "./size-picker";
import styles from "./product-view.module.css";

export function ProductView({ product }: { product: Product }) {
  // Deep links like /products/flow-leggings?color=blue open on that colour.
  const urlColor = useUrlParam("color");
  const linkedColor = isColorId(urlColor) && product.colors.some((c) => c.id === urlColor) ? urlColor : null;
  const [picked, setPicked] = useState<ColorId | null>(null);
  const color: ColorId = picked ?? linkedColor ?? product.colors[0].id;

  const [size, setSize] = useState<Size | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const errorId = useId();

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const selectColor = (next: ColorId) => {
    setPicked(next);
    const url = new URL(window.location.href);
    url.searchParams.set("color", next);
    window.history.replaceState(window.history.state, "", url);
  };

  const selectSize = (next: Size) => {
    setSize(next);
    setSizeError(false);
  };

  const addToBag = () => {
    if (!size) {
      setSizeError(true);
      return;
    }
    cartStore.add({ slug: product.slug, color, size });
    setJustAdded(true);
    showToast(`${product.name} · ${COLORS[color].name} · ${size} added`, { label: "View bag", href: "/cart" });
  };

  return (
    <div className={styles.layout}>
      <Gallery product={product} color={color} />

      <div className={styles.info}>
        <p className="eyebrow">{product.category}</p>
        <h1 className={styles.title}>{product.name}</h1>
        <p className={styles.price}>{formatPrice(product.price)}</p>
        <p className={styles.tagline}>{product.tagline}</p>

        <div className={styles.option}>
          <p className={styles.optionLabel}>
            Color <span className={styles.optionValue}>{COLORS[color].name}</span>
          </p>
          <ColorSwatches colors={product.colors} value={color} onChange={selectColor} />
        </div>

        <div className={styles.option}>
          <p className={styles.optionLabel}>
            Size <span className={styles.optionValue}>{size ?? "Select"}</span>
          </p>
          <SizePicker sizes={product.sizes} value={size} onChange={selectSize} invalid={sizeError} describedBy={sizeError ? errorId : undefined} />
          {sizeError ? (
            <p id={errorId} className={styles.error} role="alert">
              Please choose a size first.
            </p>
          ) : null}
        </div>

        <button type="button" className={`btn btn-primary btn-block ${styles.add}`} onClick={addToBag}>
          {justAdded ? (
            <>
              <CheckIcon size={18} /> Added to bag
            </>
          ) : (
            <>Add to bag · {formatPrice(product.price)}</>
          )}
        </button>

        <ul className={styles.perks}>
          <li>
            <TruckIcon size={20} /> Free shipping in Israel over {formatPrice(FREE_SHIPPING_THRESHOLD)}
          </li>
          <li>
            <ReturnIcon size={20} /> Free 30-day returns
          </li>
        </ul>

        <div className={styles.details}>
          <details open>
            <summary>Description</summary>
            <p>{product.description}</p>
          </details>
          <details>
            <summary>Features</summary>
            <ul className={styles.features}>
              {product.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </details>
          <details>
            <summary>Fabric &amp; care</summary>
            <p>{product.fabric}</p>
            <p>{product.care}</p>
          </details>
          <details>
            <summary>Fit</summary>
            <p>{product.fit}</p>
          </details>
        </div>
      </div>
    </div>
  );
}

function Gallery({ product, color }: { product: Product; color: ColorId }) {
  const track = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const shots = [
    { src: productImage(product.slug, color), alt: `${product.name} in ${COLORS[color].name} — front` },
    { src: productImage(product.slug, color, "detail"), alt: `${product.name} in ${COLORS[color].name} — Alma Activa bird logo detail` },
  ];

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
  };

  return (
    <div className={styles.gallery}>
      <div ref={track} className={styles.track} onScroll={onScroll}>
        {shots.map((shot, i) => (
          <div key={shot.src} className={styles.slide}>
            <Image
              src={shot.src}
              alt={shot.alt}
              fill
              sizes="(min-width: 900px) 50vw, 100vw"
              className={styles.slideImage}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </div>
        ))}
      </div>
      <div className={styles.dots} aria-hidden="true">
        {shots.map((shot, i) => (
          <span key={shot.src} className={styles.dot} data-active={i === active || undefined} />
        ))}
      </div>
    </div>
  );
}
