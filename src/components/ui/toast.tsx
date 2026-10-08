"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { CheckIcon } from "./icons";
import styles from "./toast.module.css";

type Toast = { id: number; message: string; action?: { label: string; href: string } };

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Shows a short confirmation above the tab bar (e.g. "Added to your bag"). */
export function showToast(message: string, action?: Toast["action"]) {
  current = { id: nextId++, message, action };
  emit();
}

function dismiss(id: number) {
  if (current?.id === id) {
    current = null;
    emit();
  }
}

const store = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => current,
  getServer: () => null,
};

export function Toaster() {
  const toast = useSyncExternalStore(store.subscribe, store.get, store.getServer);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dismiss(toast.id), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast ? (
        <div key={toast.id} className={styles.toast}>
          <span className={styles.icon}>
            <CheckIcon size={16} />
          </span>
          <span className={styles.message}>{toast.message}</span>
          {toast.action ? (
            <Link href={toast.action.href} className={styles.action} onClick={() => dismiss(toast.id)}>
              {toast.action.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
