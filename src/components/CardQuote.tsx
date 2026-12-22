"use client";

import { useId, useState, type ReactNode } from "react";
import type { StoreProduct } from "@/lib/shopify/types";
import { productEnquiry } from "@/lib/whatsapp";
import EnquireButton from "./EnquireButton";

/**
 * The bottom of a product card: a size dropdown (when the product comes in more than one size) and the
 * Get a Quote button, whose WhatsApp message names the size the buyer picked.
 */
export default function CardQuote({
  product,
  center = false,
  buttonClassName = "",
  children,
}: {
  product: StoreProduct;
  /** Home page cards are centred. */
  center?: boolean;
  buttonClassName?: string;
  /** Shown next to the button, e.g. a Details link. */
  children?: ReactNode;
}) {
  const id = useId();
  const sizes = product.variants.length > 1 ? product.variants : [];
  const [size, setSize] = useState(sizes.find((v) => v.availableForSale)?.title ?? sizes[0]?.title ?? "");

  return (
    <>
      {sizes.length > 0 && (
        <div className={`mt-2 flex items-center gap-2 text-sm ${center ? "justify-center" : ""}`}>
          <label htmlFor={id} className="text-fg/55">
            Size:
          </label>
          {/* 16px text on phones, so iPhones don't zoom in when the dropdown is tapped. */}
          <select
            id={id}
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="min-h-[36px] max-w-[11rem] cursor-pointer rounded-md border border-fg/15 bg-canvas-alt px-2.5 py-1 text-base text-fg focus:border-accent focus:outline-none sm:text-sm"
          >
            {sizes.map((v) => (
              <option key={v.id} value={v.title} disabled={!v.availableForSale}>
                {v.title}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className={`mt-auto flex flex-wrap items-center gap-4 ${center ? "justify-center pt-4" : "pt-5"}`}>
        <EnquireButton message={productEnquiry({ ...product, size: size || undefined })} context={product.name} className={buttonClassName} />
        {children}
      </div>
    </>
  );
}
