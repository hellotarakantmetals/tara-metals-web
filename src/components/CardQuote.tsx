"use client";

import { useState } from "react";
import { BOX_SIZE, minBoxes, minPieces, qtyText } from "@/lib/box";
import type { StoreProduct } from "@/lib/shopify/types";
import AddToCartButton from "./AddToCartButton";
import SizePicker from "./SizePicker";

/**
 * The bottom of a product card: a size dropdown (when the product comes in more than one size), Add to cart and the
 * minimum order. It adds one piece at a time; the bar at the bottom of the page (BoxBar) then helps fill the box.
 */
export default function CardQuote({ product, center = false }: { product: StoreProduct; /** Home page cards are centred. */ center?: boolean }) {
  const sizes = product.variants.length > 1 ? product.variants : [];
  const [size, setSize] = useState(sizes.find((v) => v.availableForSale)?.title ?? sizes[0]?.title ?? "");

  return (
    <>
      {sizes.length > 0 && (
        <div className={`mt-1 flex items-center text-sm ${center ? "justify-center gap-1.5" : "gap-3"}`}>
          <span className={`shrink-0 text-fg/55 ${center ? "" : "w-12"}`}>Size</span>
          <SizePicker
            options={sizes.map((v) => ({ title: v.title, available: v.availableForSale }))}
            value={size}
            onChange={setSize}
            label={product.name}
          />
        </div>
      )}
      <div className="mt-auto pt-4">
        <AddToCartButton product={product} size={size} qty={minPieces(product.moq)} className="w-full !px-4 !py-2.5" />
        <p className="mt-2.5 text-center text-xs text-fg/55">MOQ: {qtyText(minBoxes(product.moq) * BOX_SIZE)}</p>
      </div>
    </>
  );
}
