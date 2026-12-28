import { useSyncExternalStore } from "react";
import { getProduct, isColorId, isSize, type ColorId, type Size } from "@/lib/catalog";
import { shippingFor } from "@/lib/money";

/**
 * Shopping bag stored in localStorage and shared across components (and browser tabs)
 * through useSyncExternalStore. During SSR and hydration it reads as empty, so the
 * server HTML and the first client render always match.
 *
 * For signed-in customers the bag is also saved to their account (see "Account sync" below).
 */

export type CartItem = { slug: string; color: ColorId; size: Size; quantity: number };

export const MAX_QUANTITY = 10;
const STORAGE_KEY = "alma-activa.bag.v1";
/** Id of the customer this device's bag belongs to; absent for a guest bag. */
const OWNER_KEY = "alma-activa.bag.owner.v1";
/** Present while the bag has changes that haven't reached the account yet. */
const UNSAVED_KEY = "alma-activa.bag.unsaved.v1";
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

function readKey(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeKey(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Private mode / storage full — the bag still works for this tab.
  }
}

/** Replaces the bag on this device only. */
function store(next: CartItem[]) {
  items = next;
  writeKey(STORAGE_KEY, JSON.stringify(next));
  emit();
}

/** Replaces the bag because the customer changed it, and saves it to their account shortly after. */
function commit(next: CartItem[]) {
  store(next);
  writeKey(UNSAVED_KEY, "1");
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveCart, 800);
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

// ─── Account sync ────────────────────────────────────────────────────────────

let syncedCustomer: string | null = null;
let saveTimer: number | undefined;
let saveQueue: Promise<void> = Promise.resolve();

/** Guest bag + saved bag. The same line in both keeps the larger quantity. */
function merge(a: CartItem[], b: CartItem[]): CartItem[] {
  const merged = a.map((line) => {
    const other = b.find((i) => sameLine(i, line));
    return other ? { ...line, quantity: Math.max(line.quantity, other.quantity) } : line;
  });
  return [...merged, ...b.filter((line) => !a.some((i) => sameLine(i, line)))];
}

/** Sends unsaved changes to the account. Does nothing for guests. */
export function saveCart(): Promise<void> {
  window.clearTimeout(saveTimer);
  saveQueue = saveQueue.then(async () => {
    if (!syncedCustomer || !readKey(UNSAVED_KEY)) return;
    const sent = items;
    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sent),
        keepalive: true, // lets the save finish if the page is closing
      });
      if (response.ok && items === sent) writeKey(UNSAVED_KEY, null);
    } catch {
      // Offline — still marked unsaved, so it is sent on the next change or visit.
    }
  });
  return saveQueue;
}

/** Brings this device's bag and the customer's saved bag together after sign-in or page load. */
export async function syncCart(customerId: string, signal: AbortSignal): Promise<void> {
  load();
  syncedCustomer = null;
  if (readKey(OWNER_KEY) !== customerId || !readKey(UNSAVED_KEY)) {
    let saved: CartItem[];
    try {
      const response = await fetch("/api/cart", { signal });
      if (!response.ok) return;
      saved = sanitize(((await response.json()) as { items?: unknown }).items);
    } catch {
      return; // offline or signed out meanwhile — keep the bag on this device as it is
    }
    if (signal.aborted) return;

    const owner = readKey(OWNER_KEY);
    if (owner === null) {
      commit(merge(items, saved)); // guest bag: add it to the account
    } else if (owner !== customerId) {
      store(saved); // someone else's bag: never mix it in
      writeKey(UNSAVED_KEY, null);
    } else if (!readKey(UNSAVED_KEY)) {
      store(saved); // the account may have changed on another device
    }
    writeKey(OWNER_KEY, customerId);
  }
  syncedCustomer = customerId;
  await saveCart();
}

/** Empties this device's bag after sign-out; the saved copy stays in the account. */
export function forgetCart() {
  syncedCustomer = null;
  window.clearTimeout(saveTimer);
  store(EMPTY);
  writeKey(OWNER_KEY, null);
  writeKey(UNSAVED_KEY, null);
}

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
