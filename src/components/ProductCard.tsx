import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { getCategorySync } from "@/lib/catalog";
import { pieces } from "@/lib/format";
import CardQuote from "./CardQuote";
import SmartImage from "./SmartImage";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const cat = getCategorySync(product.category);

  return (
    <article className="card rounded-none group flex h-full flex-col overflow-hidden" data-category={product.category}>
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-canvas-alt" aria-label={`View ${product.name}`}>
        <SmartImage
          src={product.photo}
          fallback={product.image}
          alt={`${product.name} — ${product.metal}`}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full border border-fg/10 bg-canvas/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-fg/90 backdrop-blur">
          {product.categoryName ?? cat?.name ?? product.category}
        </span>
        {!product.availableForSale && (
          <span className="absolute right-4 top-4 rounded-full border border-burgundy-400/60 bg-burgundy-700/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
            Sold out
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-fg">{product.name}</Link>
        </h3>
        <dl className="mt-3 space-y-1 text-sm text-fg/65">
          <div className="flex gap-2"><dt className="text-fg/55">Metal:</dt><dd>{product.metal}</dd></div>
          {/* Products with several sizes get a size dropdown below instead. */}
          {product.variants.length <= 1 && (
            <div className="flex gap-2"><dt className="text-fg/55">Sizes:</dt><dd className="truncate">{product.sizes}</dd></div>
          )}
          {product.moq ? (
            <div className="flex gap-2"><dt className="text-fg/55">Min. order:</dt><dd>{pieces(product.moq)}</dd></div>
          ) : null}
        </dl>
        <CardQuote product={product} buttonClassName="!px-5 !py-2.5">
          <Link href={`/products/${product.slug}`} className="btn-link">
            Details
          </Link>
        </CardQuote>
      </div>
    </article>
  );
}
