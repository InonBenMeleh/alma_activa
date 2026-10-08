"use client";

import { useId } from "react";
import type { Size } from "@/lib/catalog";
import styles from "./size-picker.module.css";

type Props = {
  sizes: readonly Size[];
  value: Size | null;
  onChange: (size: Size) => void;
  invalid?: boolean;
  describedBy?: string;
};

export function SizePicker({ sizes, value, onChange, invalid, describedBy }: Props) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label="Size"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={styles.grid}
      data-invalid={invalid || undefined}
    >
      {sizes.map((size) => (
        <label key={size} className={styles.chip} data-selected={size === value || undefined}>
          <input
            type="radio"
            name={name}
            value={size}
            checked={size === value}
            onChange={() => onChange(size)}
            className={styles.input}
          />
          {size}
        </label>
      ))}
    </div>
  );
}
