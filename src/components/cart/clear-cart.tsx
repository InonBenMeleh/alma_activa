"use client";

import { useEffect } from "react";
import { cartStore } from "@/lib/cart";

/** Empties the bag once an order has been placed. Renders nothing. */
export function ClearCart() {
  useEffect(() => {
    cartStore.clear();
  }, []);
  return null;
}
