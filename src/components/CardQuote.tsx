"use client";

import { useState } from "react";
import { BOX_SIZE, minBoxes, minPieces, qtyText } from "@/lib/box";
import type { StoreProduct } from "@/lib/shopify/types";
import AddToCartButton from "./AddToCartButton";
import QtyStepper from "./shop/QtyStepper";
import SizePicker from "./SizePicker";

/**
 * The bottom of a product card: the size (when the product comes in more than one) and the quantity on one line, then
 * Add to cart and the minimum order. The bar at the bottom of the page (BoxBar) then helps fill the box.
 */
export default function CardQuote({ product }: { product: StoreProduct }) {
  const sizes = product.variants.length > 1 ? product.variants : [];
  const [size, setSize] = useState(sizes.find((v) => v.availableForSale)?.title ?? sizes[0]?.title ?? "");
  const min = minPieces(product.moq);
  const [qty, setQty] = useState(min);

  return (
    <>
      <div className="mt-auto pt-4">
        <div className="mb-3 flex gap-2">
          {sizes.length > 0 && (
            <div className="min-w-0 flex-[1.4]">
              <SizePicker
                options={sizes.map((v) => ({ title: v.title, available: v.availableForSale }))}
                value={size}
                onChange={setSize}
                label={product.name}
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <QtyStepper compact value={qty} min={min} onChange={setQty} label={product.name} />
          </div>
        </div>
        <AddToCartButton product={product} size={size} qty={qty} className="w-full !px-4 !py-2.5" />
        <p className="mt-2.5 text-center text-xs text-fg/55">MOQ: {qtyText(minBoxes(product.moq) * BOX_SIZE)}</p>
      </div>
    </>
  );
}
