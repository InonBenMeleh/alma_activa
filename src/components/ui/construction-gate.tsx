"use client";

import { useEffect, useRef } from "react";
import styles from "./construction-gate.module.css";

/** Account links, plus any button marked with `data-needs-launch` (add to bag, checkout, sign in). */
const BLOCKED = 'a[href^="/account"], a[href^="/login"], [data-needs-launch]';

/**
 * While the shop is under construction, clicking anything in BLOCKED opens this message
 * instead of doing its job. Switched on and off by UNDER_CONSTRUCTION in src/lib/site.ts.
 */
export function ConstructionGate() {
  const dialog = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(BLOCKED)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    // Capturing on window runs before React's own handlers and before links or forms act.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="construction-title"
      aria-describedby="construction-text"
      onClick={(event) => {
        if (event.target === event.currentTarget) close(); // click outside the box
      }}
    >
      <div className={styles.body}>
        <h2 id="construction-title" className={styles.title}>
          This site is still under construction
        </h2>
        <p id="construction-text" className="muted">
          Shopping and sign-in aren&apos;t open yet. Feel free to look around, and please check back soon.
        </p>
        <button type="button" className="btn btn-primary btn-block" onClick={close}>
          OK
        </button>
      </div>
    </dialog>
  );
}
