import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review your bag and check out securely with Stripe.",
  alternates: { canonical: "/cart" },
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className="container section" style={{ paddingTop: 32 }}>
      <h1 className="page-title" style={{ marginBottom: 24 }}>
        Your bag
      </h1>
      <CartView />
    </div>
  );
}
