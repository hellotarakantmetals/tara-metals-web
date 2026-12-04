"use client";

import Link from "next/link";
import { useState } from "react";
import type { StoreProduct } from "@/lib/shopify/types";
import { productEnquiry } from "@/lib/whatsapp";
import EnquireButton from "../EnquireButton";
import SmartImage from "../SmartImage";
import Carousel from "./Carousel";

export type ShopTab = { slug: string; name: string; products: StoreProduct[] };

export default function ShopTabs({ tabs }: { tabs: ShopTab[] }) {
  const [active, setActive] = useState(tabs[0]?.slug);
  const current = tabs.find((t) => t.slug === active) ?? tabs[0];
  if (!current) return null;

  return (
    <>
      <div
        role="tablist"
        aria-label="Product categories"
        className="-mx-5 mt-8 flex gap-3 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((t) => {
          const selected = t.slug === current.slug;
          return (
            <button
              key={t.slug}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(t.slug)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-5 py-2 text-sm transition ${
                selected ? "border-gold bg-gold text-ink" : "border-white/20 text-white/75 hover:border-white/40 hover:text-white"
              }`}
            >
              {t.name}
            </button>
          );
        })}
      </div>

      <Carousel
        key={current.slug}
        label={current.name}
        className="mt-10"
        itemClassName="w-[72%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]"
      >
        {current.products.map((p) => (
          <ShopCard key={p.slug} product={p} />
        ))}
      </Carousel>
    </>
  );
}

function ShopCard({ product }: { product: StoreProduct }) {
  const href = `/products/${product.slug}`;

  return (
    <article className="flex h-full flex-col text-center">
      <Link href={href} className="group relative block aspect-square overflow-hidden rounded-2xl bg-ink-700">
        <SmartImage
          src={product.photo}
          fallback={product.image}
          alt={product.name}
          sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      </Link>
      <h3 className="mt-4 font-sans text-[15px] font-normal text-white/90">
        <Link href={href} className="hover:text-white">{product.name}</Link>
      </h3>
      <p className="mt-1 text-sm text-white/50">{product.metal}</p>
      <div className="mt-auto pt-4">
        <EnquireButton message={productEnquiry(product)} context={product.name} className="w-full" />
      </div>
    </article>
  );
}
