"use client";

import { useState } from "react";
import { boxInfo, boxes, boxesOf } from "@/lib/box";
import { pieces } from "@/lib/format";
import type { StoreProduct } from "@/lib/shopify/types";
import { toast } from "@/lib/toast";
import AddToCartButton from "./AddToCartButton";
import QtyStepper from "./shop/QtyStepper";
import SizePicker from "./SizePicker";

/**
 * The bottom of a product card: the size (when the product comes in more than one) and the number of boxes on one line,
 * then Add to cart, what those boxes hold and the minimum order. `bold` is the burgundy and marigold one on the home page.
 */
export default function CardQuote({ product, bold = false }: { product: StoreProduct; bold?: boolean }) {
  const sizes = product.variants.length > 1 ? product.variants : [];
  const [size, setSize] = useState(sizes.find((v) => v.availableForSale)?.title ?? sizes[0]?.title ?? "");
  const { piecesPerBox, minBoxes } = boxInfo(product);
  const [qty, setQty] = useState(minBoxes);

  return (
    <div className="mt-auto pt-4">
      <div className="mb-3 flex gap-2">
        {sizes.length > 0 && (
          <div className={`min-w-0 ${bold ? "flex-[1.4]" : "flex-1"}`}>
            <SizePicker
              dark={bold}
              options={sizes.map((v) => ({ title: v.title, available: v.availableForSale }))}
              value={size}
              onChange={(s) => {
                setSize(s);
                toast.info(`Size ${s} selected for ${product.name}`, "choice");
              }}
              label={product.name}
            />
          </div>
        )}
        <div className={`flex-1 ${bold ? "min-w-[6.5rem]" : "min-w-0"}`}>
          <QtyStepper
            compact
            dark={bold}
            value={qty}
            min={minBoxes}
            onChange={(n) => {
              setQty(n);
              toast.info(`Quantity set to ${boxesOf(n, piecesPerBox)} for ${product.name}`, "choice");
            }}
            label={product.name}
          />
        </div>
      </div>
      <AddToCartButton
        product={product}
        size={size}
        boxes={qty}
        look={bold ? "btn-marigold" : "btn-primary"}
        className={`w-full !px-4 !py-2.5 ${bold ? "!text-[13px] !font-bold" : ""}`}
      />
      <p className="mt-2.5 text-center text-xs text-burgundy/70">
        {bold ? `MOQ: ${boxesOf(minBoxes, piecesPerBox)}` : `${boxes(qty)} = ${pieces(qty * piecesPerBox)} · MOQ: ${boxes(minBoxes)}`}
      </p>
    </div>
  );
}
