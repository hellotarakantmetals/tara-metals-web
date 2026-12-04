"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/lib/catalog";
import ProductCard from "./ProductCard";

type SortKey = "featured" | "price-asc" | "price-desc" | "name-asc";

export default function ProductsBrowser({ products, categories }: { products: Product[]; categories: Category[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initial = params.get("category") ?? "all";
  const [active, setActive] = useState(categories.some((c) => c.slug === initial) ? initial : "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  const select = (slug: string) => {
    setActive(slug);
    const url = slug === "all" ? pathname : `${pathname}?category=${slug}`;
    router.replace(url, { scroll: false });
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter(
      (p) =>
        (active === "all" || p.category === active) &&
        (!q || `${p.name} ${p.metal} ${p.description} ${p.sku}`.toLowerCase().includes(q))
    );

    if (sort === "price-asc") {
      return [...filtered].sort(
        (a, b) => Number.parseFloat(a.priceRange.minVariantPrice.amount) - Number.parseFloat(b.priceRange.minVariantPrice.amount)
      );
    }
    if (sort === "price-desc") {
      return [...filtered].sort(
        (a, b) => Number.parseFloat(b.priceRange.minVariantPrice.amount) - Number.parseFloat(a.priceRange.minVariantPrice.amount)
      );
    }
    if (sort === "name-asc") {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }
    return filtered;
  }, [products, active, query, sort]);

  const tabs = [{ slug: "all", name: "All Products" }, ...categories];
  const activeCat = categories.find((c) => c.slug === active);

  return (
    <div>
      <div className="sticky top-[72px] z-30 -mx-4 border-b border-ink-600 bg-ink/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Product categories" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
            {tabs.map((t) => {
              const count = t.slug === "all" ? products.length : products.filter((p) => p.category === t.slug).length;
              const on = active === t.slug;
              return (
                <button
                  key={t.slug}
                  role="tab"
                  data-tab={t.slug}
                  aria-selected={on}
                  onClick={() => select(t.slug)}
                  className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm transition ${
                    on ? "border-gold bg-gold text-ink" : "border-ink-500 text-white/75 hover:border-gold/60 hover:text-gold"
                  }`}
                >
                  {t.name} <span className={on ? "text-ink/70" : "text-white/40"}>({count})</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block shrink-0 sm:w-56">
              <span className="sr-only">Search products</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search kadhai, Ganesha, copper…"
                className="h-11 w-full rounded-full border border-ink-500 bg-ink-800 px-5 text-sm text-white placeholder:text-white/35 focus:border-gold focus:outline-none"
              />
            </label>
            <label className="shrink-0">
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-11 rounded-full border border-ink-500 bg-ink-800 px-4 text-sm text-white focus:border-gold focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {activeCat && <p className="mt-8 max-w-3xl text-white/65">{activeCat.blurb}</p>}

      {list.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => <ProductCard key={p.slug} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="card mt-10 p-10 text-center">
          <h2 className="text-2xl">No matching products found</h2>
          <p className="mx-auto mt-3 max-w-md text-white/65">
            Try clearing your search or switching back to All Products to browse the full collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              select("all");
            }}
            className="btn-gold mt-6"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
