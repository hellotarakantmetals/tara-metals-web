"use client";

import { useState } from "react";
import Link from "next/link";
import type { StoreProduct } from "@/lib/shopify/types";
import AddToCartButton from "./AddToCartButton";
import { CheckIcon } from "./Icons";
import ProductImageZoom from "./ProductImageZoom";
import QtyStepper from "./shop/QtyStepper";
import SmartImage from "./SmartImage";
import { boxInfo, boxesOf } from "@/lib/box";
import { pieces } from "@/lib/format";
import { toast } from "@/lib/toast";

export default function ProductDetailClient({ product }: { product: StoreProduct }) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(product.variants[0]?.id ?? "");
  // Whole boxes, starting at the minimum order.
  const { piecesPerBox, minBoxes } = boxInfo(product);
  const [quantity, setQuantity] = useState(minBoxes);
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
                className={`relative aspect-square overflow-hidden border bg-burgundy/[0.06] transition ${
                  i === activeImageIdx ? "border-burgundy ring-1 ring-burgundy" : "border-burgundy/20 hover:border-burgundy/50"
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
          <p className="text-sm uppercase tracking-widest text-burgundy/70">
            SKU {selectedVariant?.sku || product.sku}
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
              selectedVariant?.availableForSale
                ? "border border-green-700/40 bg-green-600/10 text-green-800"
                : "border border-red-600/40 bg-red-600/10 text-red-800"
            }`}
          >
            {selectedVariant?.availableForSale ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        <p className="mt-4 text-lg leading-relaxed text-burgundy/80">{product.description}</p>

        {hasMultipleVariants && (
          <div className="mt-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-burgundy">
              Select Option / Size
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const active = v.id === selectedVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      toast.info(`Size ${v.title} selected`, "choice");
                    }}
                    disabled={!v.availableForSale}
                    className={`min-h-[40px] rounded-full border px-4 py-2 text-sm transition ${
                      active
                        ? "border-burgundy bg-burgundy font-semibold text-bone"
                        : "border-burgundy/20 text-burgundy hover:border-burgundy/60 hover:bg-burgundy/10"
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
          <p className="text-xs font-semibold uppercase tracking-widest text-burgundy">Boxes</p>
          <p className="mt-2 text-sm text-burgundy/70">
            1 box = {pieces(piecesPerBox)}. MOQ: {boxesOf(minBoxes, piecesPerBox)}.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <QtyStepper
            value={quantity}
            min={minBoxes}
            onChange={(n) => {
              setQuantity(n);
              toast.info(`Quantity set to ${boxesOf(n, piecesPerBox)}`, "choice");
            }}
            label={product.name}
          />

          <AddToCartButton
            product={product}
            size={hasMultipleVariants ? selectedVariant?.title : undefined}
            boxes={quantity}
            className="min-h-[48px] flex-1 sm:flex-initial"
          />
        </div>
        <p className="mt-3 text-sm text-burgundy/70" aria-live="polite">
          You are adding: <span className="font-semibold text-burgundy">{boxesOf(quantity, piecesPerBox)}</span>
        </p>

        <dl className="mt-8 divide-y divide-burgundy/20 rounded-2xl border border-burgundy/20 bg-bone">
          {[
            ["Metal", product.metal],
            ["Sizes / capacity", product.sizes],
            ["Color", product.color],
            ["Finish", product.finish],
            ["Box", `1 box = ${pieces(piecesPerBox)}`],
            ["Minimum order", boxesOf(minBoxes, piecesPerBox)],
            ["Dispatch", "Pan-India dispatch · GST invoice with every order"],
          ]
            .filter(([, v]) => v)
            .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-4 px-5 py-3.5 text-sm">
              <dt className="text-burgundy/70">{k}</dt>
              <dd className="text-burgundy">{v}</dd>
            </div>
          ))}
        </dl>

        {product.uses.length > 0 && (
          <>
            <h2 className="mt-8 font-sans text-sm font-semibold uppercase tracking-widest text-burgundy">Ideal for</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {product.uses.map((u) => (
                <li key={u} className="flex items-center gap-1.5 rounded-full border border-burgundy/20 px-3 py-1.5 text-sm text-burgundy/80">
                  <CheckIcon className="h-3.5 w-3.5 text-burgundy" /> {u}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-5 text-xs text-burgundy/70">
          Looking for custom engraving or large institutional orders? Visit our{" "}
          <Link href="/bulk-orders" className="text-burgundy underline-offset-4 hover:underline">
            Bulk Orders
          </Link>{" "}
          page.
        </p>
      </div>
    </div>
  );
}
