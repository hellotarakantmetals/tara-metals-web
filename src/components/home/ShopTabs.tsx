"use client";

import Link from "next/link";
import { useState } from "react";
import type { StoreProduct } from "@/lib/shopify/types";
import { productEnquiry } from "@/lib/whatsapp";
import CategoryBubble from "../CategoryBubble";
import EnquireButton from "../EnquireButton";
import SmartImage from "../SmartImage";
import Carousel from "./Carousel";

export type ShopTab = { slug: string; name: string; photo?: string; image: string; products: StoreProduct[] };

export default function ShopTabs({ tabs }: { tabs: ShopTab[] }) {
  const [active, setActive] = useState(tabs[0]?.slug);
  const current = tabs.find((t) => t.slug === active) ?? tabs[0];
  if (!current) return null;

  return (
    <>
      <div
        role="tablist"
        aria-label="Product categories"
        className="-mx-5 mt-10 flex items-start gap-x-3 gap-y-6 overflow-x-auto px-5 pb-2 pt-1 [scrollbar-width:none] sm:mx-auto sm:max-w-5xl sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((t) => (
          <CategoryBubble
            key={t.slug}
            name={t.name}
            photo={t.photo}
            fallback={t.image}
            selected={t.slug === current.slug}
            onClick={() => setActive(t.slug)}
          />
        ))}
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
      <Link href={href} className="group relative block aspect-square overflow-hidden rounded-2xl bg-surface">
        <SmartImage
          src={product.photo}
          fallback={product.image}
          alt={product.name}
          sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      </Link>
      <h3 className="mt-4 font-sans text-[15px] font-normal text-fg/90">
        <Link href={href} className="hover:text-fg">{product.name}</Link>
      </h3>
      <p className="mt-1 text-sm text-fg/65">{product.metal}</p>
      <div className="mt-auto pt-4">
        <EnquireButton message={productEnquiry(product)} context={product.name} className="w-full" />
      </div>
    </article>
  );
}
