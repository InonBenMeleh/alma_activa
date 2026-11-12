import type { CSSProperties } from "react";
import { LOGOTYPE_HEIGHT, LOGOTYPE_PATH, LOGOTYPE_WIDTH, MARK_PATH } from "./paths";

type Props = { className?: string; style?: CSSProperties; title?: string };

/** "ΛLMΛ ΛCTIVΛ" logotype with the bird-on-a-branch mark. Inherits `color`. */
export function Logotype({ className, style, title = "Alma Activa" }: Props) {
  return (
    <svg viewBox={`0 0 ${LOGOTYPE_WIDTH} ${LOGOTYPE_HEIGHT}`} className={className} style={style} role="img" aria-label={title} focusable="false">
      <path d={LOGOTYPE_PATH} fill="currentColor" />
    </svg>
  );
}

/** The bird-on-a-branch mark on its own. Decorative unless a title is given. */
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
