"use client";

import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { saveCart, syncCart } from "@/lib/cart";

/** Keeps the bag saved to the signed-in customer's account. Renders nothing. */
export function CartSync() {
  const { data: session } = authClient.useSession();
  const customerId = session?.user.id;

  useEffect(() => {
    if (!customerId) return;
    const controller = new AbortController();
    void syncCart(customerId, controller.signal);
    const onHide = () => void saveCart();
    window.addEventListener("pagehide", onHide);
    return () => {
      controller.abort();
      window.removeEventListener("pagehide", onHide);
    };
  }, [customerId]);

  return null;
}
