import type { CSSProperties } from "react";
import { LOGOTYPE_PATH, LOGOTYPE_WIDTH, MARK_PATH } from "./paths";

type Props = { className?: string; style?: CSSProperties; title?: string };

/** "VΛYO" logotype — the O is the wavy-circle mark. Inherits `color`. */
export function Logotype({ className, style, title = "Vayo" }: Props) {
  return (
    <svg viewBox={`0 0 ${LOGOTYPE_WIDTH} 100`} className={className} style={style} role="img" aria-label={title} focusable="false">
      <path d={LOGOTYPE_PATH} fill="currentColor" />
    </svg>
  );
}

/** The wavy-circle mark on its own. Decorative unless a title is given. */
export function Mark({ className, style, title }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={style}
      focusable="false"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}
