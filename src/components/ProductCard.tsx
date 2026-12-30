import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { getCategorySync } from "@/lib/catalog";
import CardQuote from "./CardQuote";
import SmartImage from "./SmartImage";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const cat = getCategorySync(product.category);

  return (
    <article className="card rounded-none group flex h-full flex-col overflow-hidden" data-category={product.category}>
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-burgundy/[0.06]" aria-label={`View ${product.name}`}>
        <SmartImage
          src={product.photo}
          fallback={product.image}
          alt={`${product.name} — ${product.metal}`}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full border border-burgundy/15 bg-bone/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-burgundy backdrop-blur">
          {product.categoryName ?? cat?.name ?? product.category}
        </span>
        {!product.availableForSale && (
          <span className="absolute right-4 top-4 rounded-full border border-burgundy/60 bg-burgundy/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-bone backdrop-blur">
            Sold out
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg leading-snug">
          <Link href={`/products/${product.slug}`} className="underline-offset-4 hover:underline">{product.name}</Link>
        </h3>
        <dl className="mt-3 space-y-1 text-sm text-burgundy/70">
          <div className="flex gap-3"><dt className="w-12 shrink-0 text-burgundy/70">Metal</dt><dd>{product.metal}</dd></div>
          {/* Products with several sizes get a size dropdown below instead. */}
          {product.variants.length <= 1 && (
            <div className="flex gap-3"><dt className="w-12 shrink-0 text-burgundy/70">Size</dt><dd className="truncate">{product.sizes}</dd></div>
          )}
        </dl>
        <CardQuote product={product} />
      </div>
    </article>
  );
}
