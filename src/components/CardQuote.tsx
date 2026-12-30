"use client";

import { useId, useState } from "react";
import { BOX_SIZE, minBoxes, minPieces, qtyText, type Unit } from "@/lib/box";
import type { StoreProduct } from "@/lib/shopify/types";
import AddToCartButton from "./AddToCartButton";
import UnitChoice from "./UnitChoice";

/**
 * The bottom of a product card: a size dropdown (when the product comes in more than one size), the minimum order,
 * the single piece / box choice, and Add to cart, which uses what the buyer picked.
 */
export default function CardQuote({ product, center = false }: { product: StoreProduct; /** Home page cards are centred. */ center?: boolean }) {
  const id = useId();
  const sizes = product.variants.length > 1 ? product.variants : [];
  const [size, setSize] = useState(sizes.find((v) => v.availableForSale)?.title ?? sizes[0]?.title ?? "");

  const [unit, setUnit] = useState<Unit>("box");
  const qty = unit === "box" ? minBoxes(product.moq) * BOX_SIZE : 1;

  const row = "flex items-center gap-3";
  // On the left-aligned cards every label has the same width, so the values line up with "Metal" above.
  const labelClass = `shrink-0 text-fg/55 ${center ? "sr-only" : "w-12"}`;

  return (
    <>
      <div className="mt-3 space-y-2.5 text-sm">
        {sizes.length > 0 && (
          <div className={row}>
            <label htmlFor={id} className={labelClass}>
              Size
            </label>
            <span className="relative block min-w-0 flex-1">
              {/* 16px text on phones, so iPhones don't zoom in when the dropdown is tapped. */}
              <select
                id={id}
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="h-10 w-full cursor-pointer appearance-none truncate rounded-md border border-fg/15 bg-transparent pl-3 pr-8 text-base text-fg/90 transition hover:border-fg/40 focus:border-accent focus:outline-none sm:text-sm"
              >
                {sizes.map((v) => (
                  <option key={v.id} value={v.title} disabled={!v.availableForSale}>
                    {center ? `Size ${v.title}` : v.title}
                  </option>
                ))}
              </select>
              <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-fg/55" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 4l4 4 4-4" />
              </svg>
            </span>
          </div>
        )}
        {minPieces(product.moq) === 1 && (
          <div className={row}>
            <span className={labelClass}>Qty</span>
            <UnitChoice value={unit} onChange={setUnit} moq={product.moq} label={product.name} />
          </div>
        )}
      </div>
      <div className="mt-auto pt-5">
        <AddToCartButton product={product} size={size} qty={qty} className="w-full !px-4 !py-2.5" />
        <p className="mt-2.5 text-center text-xs text-fg/55">MOQ: {qtyText(minBoxes(product.moq) * BOX_SIZE)}</p>
      </div>
    </>
  );
}
