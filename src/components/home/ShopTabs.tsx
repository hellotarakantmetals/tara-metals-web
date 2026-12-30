"use client";

import Link from "next/link";
import { useState } from "react";
import type { StoreProduct } from "@/lib/shopify/types";
import { toast } from "@/lib/toast";
import CategoryBubble from "../CategoryBubble";
import CategoryStrip from "../CategoryStrip";
import CardQuote from "../CardQuote";
import SmartImage from "../SmartImage";
import Carousel from "./Carousel";

export type ShopTab = { slug: string; name: string; photo?: string; image: string; products: StoreProduct[] };

export default function ShopTabs({ tabs }: { tabs: ShopTab[] }) {
  const [active, setActive] = useState(tabs[0]?.slug);
  const current = tabs.find((t) => t.slug === active) ?? tabs[0];
  if (!current) return null;

  return (
    <>
      <CategoryStrip className="mt-10">
        {tabs.map((t) => (
          <CategoryBubble
            key={t.slug}
            name={t.name}
            photo={t.photo}
            fallback={t.image}
            selected={t.slug === current.slug}
            onClick={() => {
              setActive(t.slug);
              toast.info(`Showing ${t.slug === "all" ? "all products" : t.name}: ${t.products.length} ${t.products.length === 1 ? "product" : "products"}`, "filter");
            }}
          />
        ))}
      </CategoryStrip>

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
      <Link href={href} className="group relative block aspect-square overflow-hidden bg-burgundy/[0.06]">
        <SmartImage
          src={product.photo}
          fallback={product.image}
          alt={product.name}
          sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover rounded-xl transition duration-700 group-hover:scale-110"
        />
      </Link>
      <h3 className="mt-4 font-sans text-[15px] font-normal text-burgundy">
        <Link href={href} className="underline-offset-4 hover:underline">{product.name}</Link>
      </h3>
      <p className="mt-1 text-sm text-burgundy/70">{product.metal}</p>
      <CardQuote product={product} bold />
    </article>
  );
}
