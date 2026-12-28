"use client";

import Image from "next/image";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ReturnIcon, TruckIcon } from "@/components/ui/icons";
import { showToast } from "@/components/ui/toast";
import { cartStore } from "@/lib/cart";
import { COLORS, isColorId, productImage, productVideo, type ColorId, type Product, type Size } from "@/lib/catalog";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/money";
import { useUrlParam } from "@/lib/use-url-param";
import { ColorSwatches } from "./color-swatches";
import { SizePicker } from "./size-picker";
import styles from "./product-view.module.css";

export function ProductView({ product }: { product: Product }) {
  // Deep links like /products/flight-leggings?color=blue open on that colour.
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

        <button type="button" className={`btn btn-primary btn-block ${styles.add}`} onClick={addToBag} data-needs-launch>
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
          {product.sizeChart ? (
            <details>
              <summary>Size chart</summary>
              <div className={styles.chartWrap}>
                <table className={styles.chart}>
                  <caption>Garment measurements in cm · style {product.styleNo}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Measurement</th>
                      {product.sizes.map((s) => (
                        <th key={s} scope="col">
                          {s}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {product.sizeChart.map((row, i, rows) => (
                      <Fragment key={`${row.group ?? ""}-${row.label}`}>
                        {row.group && row.group !== rows[i - 1]?.group ? (
                          <tr className={styles.chartGroup}>
                            <th scope="rowgroup" colSpan={product.sizes.length + 1}>
                              {row.group}
                            </th>
                          </tr>
                        ) : null}
                        <tr>
                          <th scope="row">{row.label}</th>
                          {product.sizes.map((s) => (
                            <td key={s}>{row.values[s] ?? "—"}</td>
                          ))}
                        </tr>
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ) : null}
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
  const video = product.hasVideo ? productVideo(product.slug) : null;
  const slides = shots.length + (video ? 1 : 0);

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
        {video ? (
          <div className={styles.slide}>
            <GalleryVideo src={video.src} poster={video.poster} label={`${product.name} in every colour`} />
          </div>
        ) : null}
      </div>
      <div className={styles.dots} aria-hidden="true">
        {Array.from({ length: slides }, (_, i) => (
          <span key={i} className={styles.dot} data-active={i === active || undefined} />
        ))}
      </div>
    </div>
  );
}

/** Muted looping product video. Plays only while visible, and not for people who prefer reduced motion. */
function GalleryVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={styles.slideVideo}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
    />
  );
}
