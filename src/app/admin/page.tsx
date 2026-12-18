import Link from "next/link";
import { isImported, listProducts, PAGE_SIZE, requireAdmin } from "@/lib/admin/data";
import ImportPanel from "./ImportPanel";
import ToggleVisible from "./RowActions";
import { thumb } from "./client";
import { ui } from "./ui";

export default async function ProductsPage({ searchParams }: { searchParams: { q?: string; page?: string; saved?: string } }) {
  requireAdmin();

  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1);

  let data: Awaited<ReturnType<typeof listProducts>>;
  try {
    if (!(await isImported())) return <ImportPanel />;
    data = await listProducts(q, page);
  } catch (error) {
    console.error("[admin] could not load products:", error);
    return (
      <p className={ui.error}>
        The products could not be loaded. Please reload the page. If it keeps happening, ask your developer to check the Sanity key.
      </p>
    );
  }

  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const link = (p: number) => `/admin?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <div className="space-y-5">
      {searchParams.saved && (
        <p className={ui.success} role="status">
          Saved. Your website will show the change within a minute.
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl">Products</h1>
        <Link href="/admin/products/new" className={ui.btn}>
          ＋ Add product
        </Link>
      </div>

      <form action="/admin" className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name or code" className={ui.input} aria-label="Search products" />
        <button type="submit" className={ui.btn2}>
          Search
        </button>
      </form>

      <p className="text-sm text-fg/65">
        {q ? `${data.total} found for “${q}”` : `${data.total} product${data.total === 1 ? "" : "s"}`}
        {q && (
          <>
            {" · "}
            <Link href="/admin" className="font-semibold text-burgundy underline">
              Show all
            </Link>
          </>
        )}
      </p>

      {data.items.length === 0 ? (
        <p className={ui.card}>{q ? "No products match your search." : "No products yet. Press “Add product” to add the first one."}</p>
      ) : (
        <ul className="space-y-3">
          {data.items.map((p) => {
            const hidden = p.visible === false;
            const image = p.photo || p.fallbackImage;
            return (
              <li key={p._id} className={`${ui.card} flex items-center gap-3 !p-3 ${hidden ? "opacity-70" : ""}`}>
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-canvas-alt sm:h-20 sm:w-20">
                  {image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb(image, 160)} alt="" className="h-full w-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/products/${p._id}`} className="line-clamp-2 text-base font-semibold text-fg hover:text-burgundy">
                    {p.name}
                  </Link>
                  <p className="truncate text-sm text-fg/60">{[p.sku, p.category].filter(Boolean).join(" · ") || "No category"}</p>
                  {(hidden || p.inStock === false) && (
                    <p className="mt-1 flex gap-1.5 text-xs font-semibold">
                      {hidden && <span className="rounded-full bg-fg/10 px-2 py-0.5">Hidden from website</span>}
                      {p.inStock === false && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">Out of stock</span>}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  <Link href={`/admin/products/${p._id}`} className={ui.btn2}>
                    Edit
                  </Link>
                  <ToggleVisible id={p._id} visible={!hidden} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label="Pages">
          {page > 1 ? (
            <Link href={link(page - 1)} className={ui.btn2}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-fg/65">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={link(page + 1)} className={ui.btn2}>
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
