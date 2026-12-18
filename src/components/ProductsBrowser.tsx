"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/lib/catalog";
import CategoryBubble from "./CategoryBubble";
import ProductCard from "./ProductCard";

type SortKey = "featured" | "name-asc";

export default function ProductsBrowser({ products, categories }: { products: Product[]; categories: Category[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initial = params.get("category") ?? "all";
  const [active, setActive] = useState(categories.some((c) => c.slug === initial) ? initial : "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const allPhoto = (products.find((p) => p.photo?.startsWith("/images/real")) ?? products.find((p) => p.photo))?.photo;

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

    if (sort === "name-asc") {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }
    return filtered;
  }, [products, active, query, sort]);

  const tabs = [{ slug: "all", name: "All Products", photo: allPhoto, image: "/images/gallery/showroom.svg" }, ...categories];
  const activeCat = categories.find((c) => c.slug === active);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Product categories"
        className="-mx-4 flex items-start gap-x-3 gap-y-6 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:none] sm:mx-auto sm:max-w-5xl sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((t) => (
          <CategoryBubble
            key={t.slug}
            tab={t.slug}
            name={t.name}
            photo={t.photo}
            fallback={t.image}
            selected={active === t.slug}
            onClick={() => select(t.slug)}
          />
        ))}
      </div>

      <div className="mt-8 border-y border-fg/15 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm font-semibold text-fg/80">
            {activeCat ? activeCat.name : "All Products"} <span className="font-normal text-fg/55">({list.length})</span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block shrink-0 sm:w-56">
              <span className="sr-only">Search products</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search kadhai, Ganesha, copper…"
                className="h-11 w-full rounded-full border border-fg/15 bg-canvas-alt px-5 text-sm text-fg placeholder:text-fg/55 focus:border-accent focus:outline-none"
              />
            </label>
            <label className="shrink-0">
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-11 rounded-full border border-fg/15 bg-canvas-alt px-4 text-sm text-fg focus:border-accent focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {activeCat && <p className="mt-8 max-w-3xl text-fg/70">{activeCat.blurb}</p>}

      {list.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => <ProductCard key={p.slug} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="card mt-10 p-10 text-center">
          <h2 className="text-2xl">No matching products found</h2>
          <p className="mx-auto mt-3 max-w-md text-fg/70">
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
