import type { Money } from "./shopify/types";

export function formatPrice(money: Money | { amount: string | number; currencyCode?: string }): string {
  const numeric = typeof money.amount === "number" ? money.amount : Number.parseFloat(money.amount);
  const currency = money.currencyCode || process.env.NEXT_PUBLIC_STORE_CURRENCY || "INR";

  if (!Number.isFinite(numeric)) {
    return "";
  }

  const hasFraction = Math.round(numeric * 100) % 100 !== 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numeric);
}

/** "1 piece" / "2 pieces", for the minimum order quantity. */
export const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;
