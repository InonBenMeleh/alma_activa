/** Shipping rules (agorot). */
export const FREE_SHIPPING_THRESHOLD = 35000; // ₪350
export const STANDARD_SHIPPING = 2900; // ₪29

export function shippingFor(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
}

/**
 * Formats agorot as shekels, e.g. 16900 → "₪169", 16950 → "₪169.50".
 * Hand-rolled (instead of Intl) so the server and every browser render identical text.
 */
export function formatPrice(agorot: number): string {
  const sign = agorot < 0 ? "-" : "";
  const abs = Math.abs(Math.round(agorot));
  const whole = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const cents = abs % 100;
  return `${sign}₪${whole}${cents ? `.${cents.toString().padStart(2, "0")}` : ""}`;
}

/** "169.00" — the decimal string format schema.org offers expect. */
export function toDecimalString(agorot: number): string {
  return (agorot / 100).toFixed(2);
}
