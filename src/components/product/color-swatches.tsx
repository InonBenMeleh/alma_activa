"use client";

import { useId } from "react";
import type { ColorId, ProductColor } from "@/lib/catalog";
import styles from "./color-swatches.module.css";

type Props = {
  colors: ProductColor[];
  value: ColorId;
  onChange: (color: ColorId) => void;
  size?: "sm" | "lg";
  label?: string;
};

/** Accessible colour picker built on native radio buttons. */
export function ColorSwatches({ colors, value, onChange, size = "lg", label = "Color" }: Props) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={`${styles.group} ${size === "sm" ? styles.sm : styles.lg}`}>
      {colors.map((color) => {
        const selected = color.id === value;
        return (
          <label key={color.id} className={styles.swatch} data-selected={selected || undefined} title={color.name}>
            <input
              type="radio"
              name={name}
              value={color.id}
              checked={selected}
              onChange={() => onChange(color.id)}
              className={styles.input}
            />
            <span className={styles.dot} style={{ backgroundColor: color.hex }} data-light={color.id === "white" || undefined} />
            <span className="visually-hidden">{color.name}</span>
          </label>
        );
      })}
    </div>
  );
}
