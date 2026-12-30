"use client";

import { useState } from "react";
import Link from "next/link";
import type { StoreProduct } from "@/lib/shopify/types";
import AddToCartButton from "./AddToCartButton";
import { CheckIcon, MinusIcon, PlusIcon } from "./Icons";
import ProductImageZoom from "./ProductImageZoom";
import SmartImage from "./SmartImage";
import UnitChoice from "./UnitChoice";
import { BOX_NOTE, BOX_SIZE, minBoxes, qtyText, type Unit } from "@/lib/box";

export default function ProductDetailClient({ product }: { product: StoreProduct }) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(product.variants[0]?.id ?? "");
  // The stepper counts boxes or single pieces, whichever the buyer picked. It starts at the minimum order.
  const [unit, setUnit] = useState<Unit>("box");
  const minQty = unit === "box" ? minBoxes(product.moq) : 1;
  const [quantity, setQuantity] = useState(minQty);
  const totalPieces = unit === "box" ? quantity * BOX_SIZE : quantity;
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const galleryImages = product.images.length > 0 ? product.images : [{ url: product.photo ?? product.image, altText: product.name }];
  // The zoom view can page through every photo; a size with its own photo shows that one first.
  const zoomImages = galleryImages.map((g) => ({ url: g.url, alt: g.altText || product.name }));
  const variantUrl = selectedVariant?.image?.url;
  let zoomIndex = Math.min(activeImageIdx, zoomImages.length - 1);
  if (variantUrl) {
    const k = zoomImages.findIndex((z) => z.url === variantUrl);
    if (k >= 0) zoomIndex = k;
    else {
      zoomImages.unshift({ url: variantUrl, alt: `${product.name} — ${product.metal}` });
      zoomIndex = 0;
    }
  }
  const hasMultipleVariants =
    product.variants.length > 1 ||
    (product.variants[0]?.title && product.variants[0].title !== "Default Title");

  return (
    <div className="container grid gap-12 lg:grid-cols-2">
      <div>
        <ProductImageZoom images={zoomImages} index={zoomIndex} fallback={product.image} />
        {galleryImages.length > 1 && (
          <div className="mt-4 grid grid-cols-5 gap-3">
            {galleryImages.slice(0, 5).map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`relative aspect-square overflow-hidden border bg-canvas-alt transition ${
                  i === activeImageIdx ? "border-accent ring-1 ring-accent" : "border-fg/15 hover:border-accent/50"
                }`}
              >
                <SmartImage src={img.url} fallback={product.image} alt={img.altText || product.name} sizes="120px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm uppercase tracking-widest text-fg/55">
            SKU {selectedVariant?.sku || product.sku}
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
              selectedVariant?.availableForSale
                ? "border border-accent/40 bg-accent/10 text-accent"
                : "border border-burgundy-500/40 bg-burgundy-700/10 text-burgundy-700"
            }`}
          >
            {selectedVariant?.availableForSale ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        <p className="mt-4 text-lg leading-relaxed text-fg/80">{product.description}</p>

        {hasMultipleVariants && (
          <div className="mt-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Select Option / Size
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const active = v.id === selectedVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    disabled={!v.availableForSale}
                    className={`min-h-[40px] rounded-full border px-4 py-2 text-sm transition ${
                      active
                        ? "border-cta bg-cta font-semibold text-cta-fg"
                        : "border-fg/15 text-fg/90 hover:border-accent/60 hover:text-accent"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {v.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Order by</p>
          <div className="mt-3">
            <UnitChoice
              large
              value={unit}
              onChange={(u) => {
                setUnit(u);
                setQuantity(u === "box" ? minBoxes(product.moq) : 1);
              }}
              moq={product.moq}
              label={product.name}
            />
          </div>
          <p className="mt-3 text-sm text-fg/65">
            MOQ: {qtyText(minBoxes(product.moq) * BOX_SIZE)}. {BOX_NOTE}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <div className="inline-flex h-12 items-center rounded-full border border-fg/15 bg-canvas-alt px-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-10 w-10 items-center justify-center text-fg/80 hover:text-accent"
            >
              <MinusIcon className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={minQty}
              max={Math.max(999, minQty)}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(minQty, Math.min(Math.max(999, minQty), Number(e.target.value) || minQty)))}
              aria-label={unit === "box" ? "Number of boxes" : "Number of pieces"}
              className="w-12 bg-transparent text-center text-sm font-semibold text-fg focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(Math.max(999, minQty), q + 1))}
              aria-label="Increase quantity"
              className="flex h-10 w-10 items-center justify-center text-fg/80 hover:text-accent"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>

          <AddToCartButton
            product={product}
            size={hasMultipleVariants ? selectedVariant?.title : undefined}
            qty={totalPieces}
            className="min-h-[48px] flex-1 sm:flex-initial"
          />
        </div>
        <p className="mt-3 text-sm text-fg/65" aria-live="polite">
          You are adding: <span className="font-semibold text-fg/90">{qtyText(totalPieces)}</span>
        </p>

        <dl className="mt-8 divide-y divide-fg/15 rounded-2xl border border-fg/15 bg-surface/60">
          {[
            ["Metal", product.metal],
            ["Sizes / capacity", product.sizes],
            ["Color", product.color],
            ["Finish", product.finish],
            ["Minimum order", qtyText(minBoxes(product.moq) * BOX_SIZE)],
            ["Dispatch", "Pan-India dispatch · GST invoice with every order"],
          ]
            .filter(([, v]) => v)
            .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-4 px-5 py-3.5 text-sm">
              <dt className="text-fg/55">{k}</dt>
              <dd className="text-fg/90">{v}</dd>
            </div>
          ))}
        </dl>

        {product.uses.length > 0 && (
          <>
            <h2 className="mt-8 font-sans text-sm font-semibold uppercase tracking-widest text-accent">Ideal for</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {product.uses.map((u) => (
                <li key={u} className="flex items-center gap-1.5 rounded-full border border-fg/15 px-3 py-1.5 text-sm text-fg/80">
                  <CheckIcon className="h-3.5 w-3.5 text-accent" /> {u}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-5 text-xs text-fg/55">
          Looking for custom engraving or large institutional orders? Visit our{" "}
          <Link href="/bulk-orders" className="text-accent underline-offset-4 hover:underline">
            Bulk Orders
          </Link>{" "}
          page.
        </p>
      </div>
    </div>
  );
}
