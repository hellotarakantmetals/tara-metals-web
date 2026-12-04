"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { StoreProduct } from "@/lib/shopify/types";
import AddToCartButton from "./AddToCartButton";
import { CheckIcon, MinusIcon, PhoneIcon, PlusIcon } from "./Icons";
import SmartImage from "./SmartImage";
import { site } from "@/lib/site";

export default function ProductDetailClient({ product }: { product: StoreProduct }) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(product.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const galleryImages = product.images.length > 0 ? product.images : [{ url: product.photo ?? product.image, altText: product.name }];
  const currentImg = galleryImages[activeImageIdx] ?? galleryImages[0];
  const hasMultipleVariants =
    product.variants.length > 1 ||
    (product.variants[0]?.title && product.variants[0].title !== "Default Title");

  return (
    <div className="container grid gap-12 lg:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-gold/30 bg-ink-800">
          <SmartImage
            src={selectedVariant?.image?.url || currentImg?.url}
            fallback={product.image}
            alt={currentImg?.altText || `${product.name} — ${product.metal}`}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        {galleryImages.length > 1 && (
          <div className="mt-4 grid grid-cols-5 gap-3">
            {galleryImages.slice(0, 5).map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-ink-800 transition ${
                  i === activeImageIdx ? "border-gold ring-1 ring-gold" : "border-ink-600 hover:border-gold/50"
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
          <p className="text-sm uppercase tracking-widest text-white/45">
            SKU {selectedVariant?.sku || product.sku}
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
              selectedVariant?.availableForSale
                ? "border border-gold/40 bg-gold/10 text-gold"
                : "border border-kumkum/40 bg-kumkum/15 text-kumkum-400"
            }`}
          >
            {selectedVariant?.availableForSale ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {selectedVariant && (
          <div className="mt-4 flex items-baseline gap-3">
            <p className="font-display text-3xl font-bold text-gold">
              {formatPrice(selectedVariant.price)}
            </p>
            {selectedVariant.compareAtPrice &&
              Number.parseFloat(selectedVariant.compareAtPrice.amount) >
                Number.parseFloat(selectedVariant.price.amount) && (
                <span className="text-base text-white/40 line-through">
                  {formatPrice(selectedVariant.compareAtPrice)}
                </span>
              )}
          </div>
        )}

        <p className="mt-4 text-lg leading-relaxed text-white/75">{product.description}</p>

        {hasMultipleVariants && (
          <div className="mt-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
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
                        ? "border-gold bg-gold font-semibold text-ink"
                        : "border-ink-500 text-white/80 hover:border-gold/60 hover:text-gold"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {v.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <div className="inline-flex h-12 items-center rounded-full border border-ink-500 bg-ink-800 px-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-10 w-10 items-center justify-center text-white/70 hover:text-gold"
            >
              <MinusIcon className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={1}
              max={999}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(999, Number(e.target.value) || 1)))}
              aria-label="Quantity"
              className="w-12 bg-transparent text-center text-sm font-semibold text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(999, q + 1))}
              aria-label="Increase quantity"
              className="flex h-10 w-10 items-center justify-center text-white/70 hover:text-gold"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>

          <AddToCartButton
            product={product}
            variantId={selectedVariant?.id}
            quantity={quantity}
            className="min-h-[48px] flex-1 sm:flex-initial"
          />

          <a href={`tel:${site.phoneE164}`} className="btn-outline min-h-[48px]">
            <PhoneIcon className="h-4 w-4" /> Call Us
          </a>
        </div>

        <dl className="mt-8 divide-y divide-ink-600 rounded-2xl border border-ink-600 bg-ink-700/60">
          {[
            ["Metal", product.metal],
            ["Sizes / capacity", product.sizes],
            ["Finish", product.finish],
            ["Dispatch", "Pan-India shipping · GST invoice available at checkout"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-4 px-5 py-3.5 text-sm">
              <dt className="text-white/45">{k}</dt>
              <dd className="text-white/85">{v}</dd>
            </div>
          ))}
        </dl>

        {product.uses.length > 0 && (
          <>
            <h2 className="mt-8 font-sans text-sm font-semibold uppercase tracking-widest text-gold">Ideal for</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {product.uses.map((u) => (
                <li key={u} className="flex items-center gap-1.5 rounded-full border border-ink-500 px-3 py-1.5 text-sm text-white/75">
                  <CheckIcon className="h-3.5 w-3.5 text-gold" /> {u}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-5 text-xs text-white/45">
          Looking for custom engraving or large institutional orders? Visit our{" "}
          <Link href="/bulk-orders" className="text-gold underline-offset-4 hover:underline">
            Bulk Orders
          </Link>{" "}
          page.
        </p>
      </div>
    </div>
  );
}
