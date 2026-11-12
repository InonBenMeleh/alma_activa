import { useSyncExternalStore } from "react";
import { getProduct, isColorId, isSize, type ColorId, type Size } from "@/lib/catalog";
import { shippingFor } from "@/lib/money";

/**
 * Shopping bag stored in localStorage and shared across components (and browser tabs)
 * through useSyncExternalStore. During SSR and hydration it reads as empty, so the
 * server HTML and the first client render always match.
 */

export type CartItem = { slug: string; color: ColorId; size: Size; quantity: number };

export const MAX_QUANTITY = 10;
const STORAGE_KEY = "alma-activa.bag.v1";
const EMPTY: CartItem[] = [];

let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function sanitize(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return EMPTY;
  const clean: CartItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const { slug, color, size, quantity } = raw as Record<string, unknown>;
    if (typeof slug !== "string" || !getProduct(slug) || !isColorId(color) || !isSize(size)) continue;
    const qty = typeof quantity === "number" && Number.isFinite(quantity) ? Math.floor(quantity) : 1;
    clean.push({ slug, color, size, quantity: Math.min(Math.max(qty, 1), MAX_QUANTITY) });
  }
  return clean;
}

function readStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  items = readStorage();
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      items = readStorage();
      emit();
    }
  });
}

function emit() {
  for (const listener of listeners) listener();
}

function commit(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode / storage full — the bag still works for this tab.
  }
  emit();
}

const sameLine = (a: CartItem, b: Pick<CartItem, "slug" | "color" | "size">) =>
  a.slug === b.slug && a.color === b.color && a.size === b.size;

export const cartStore = {
  subscribe(listener: () => void) {
    load();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): CartItem[] {
    load();
    return items;
  },
  getServerSnapshot(): CartItem[] {
    return EMPTY;
  },
  add(line: Omit<CartItem, "quantity">, quantity = 1) {
    load();
    const existing = items.find((i) => sameLine(i, line));
    if (existing) {
      commit(
        items.map((i) => (sameLine(i, line) ? { ...i, quantity: Math.min(i.quantity + quantity, MAX_QUANTITY) } : i)),
      );
    } else {
      commit([...items, { ...line, quantity: Math.min(quantity, MAX_QUANTITY) }]);
    }
  },
  setQuantity(line: Omit<CartItem, "quantity">, quantity: number) {
    load();
    if (quantity <= 0) return cartStore.remove(line);
    commit(items.map((i) => (sameLine(i, line) ? { ...i, quantity: Math.min(quantity, MAX_QUANTITY) } : i)));
  },
  remove(line: Omit<CartItem, "quantity">) {
    load();
    commit(items.filter((i) => !sameLine(i, line)));
  },
  clear() {
    load();
    commit(EMPTY);
  },
};

export function useCart() {
  const cart = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);
  let count = 0;
  let subtotal = 0;
  for (const item of cart) {
    count += item.quantity;
    subtotal += (getProduct(item.slug)?.price ?? 0) * item.quantity;
  }
  const shipping = shippingFor(subtotal);
  return { items: cart, count, subtotal, shipping, total: subtotal + shipping };
}

const noopSubscribe = () => () => {};

/** False during SSR/hydration, true once running in the browser. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
