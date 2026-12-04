import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { getCategorySync } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "./AddToCartButton";
import SmartImage from "./SmartImage";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const cat = getCategorySync(product.category);
  const firstVariant = product.variants[0];
  const minPrice = product.priceRange.minVariantPrice;
  const maxPrice = product.priceRange.maxVariantPrice;
  const hasPriceRange = minPrice.amount !== maxPrice.amount;

  return (
    <article className="card group flex h-full flex-col overflow-hidden" data-category={product.category}>
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-ink-800" aria-label={`View ${product.name}`}>
        <SmartImage
          src={product.photo}
          fallback={product.image}
          alt={`${product.name} — ${product.metal}`}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-ink/70 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white/80 backdrop-blur">
          {product.categoryName ?? cat?.name ?? product.category}
        </span>
        {!product.availableForSale && (
          <span className="absolute right-4 top-4 rounded-full border border-kumkum/50 bg-ink/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-kumkum-400 backdrop-blur">
            Sold out
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-white">{product.name}</Link>
        </h3>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="font-display text-lg text-gold">
            {hasPriceRange ? `From ${formatPrice(minPrice)}` : formatPrice(minPrice)}
          </p>
          {firstVariant?.compareAtPrice && Number.parseFloat(firstVariant.compareAtPrice.amount) > Number.parseFloat(firstVariant.price.amount) && (
            <span className="text-xs text-white/40 line-through">
              {formatPrice(firstVariant.compareAtPrice)}
            </span>
          )}
        </div>
        <dl className="mt-3 space-y-1 text-sm text-white/55">
          <div className="flex gap-2"><dt className="text-white/35">Metal:</dt><dd>{product.metal}</dd></div>
          <div className="flex gap-2"><dt className="text-white/35">Sizes:</dt><dd className="truncate">{product.sizes}</dd></div>
        </dl>
        <div className="mt-auto flex flex-wrap items-center gap-4 pt-5">
          <AddToCartButton product={product} className="!px-5 !py-2.5" />
          <Link href={`/products/${product.slug}`} className="btn-link">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
