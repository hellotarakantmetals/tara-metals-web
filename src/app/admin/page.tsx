import Link from "next/link";
import { isImported, listProducts, PAGE_SIZE, productPath, requireAdmin } from "@/lib/admin/data";
import { CheckIcon, DownloadIcon, ExternalIcon, PencilIcon, PlusIcon, SearchIcon } from "./AdminIcons";
import ImportPanel from "./ImportPanel";
import PageHeader from "./PageHeader";
import PhotoGuide from "./PhotoGuide";
import ToggleVisible, { DeleteProduct, DuplicateProduct } from "./RowActions";
import { thumb } from "./client";
import { ui } from "./ui";

export default async function ProductsPage(props: { searchParams: Promise<{ q?: string; page?: string; saved?: string }> }) {
  await requireAdmin();
  const searchParams = await props.searchParams;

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
    <div>
      <PageHeader
        title="Products"
        description="Everything you sell. Add a new product, or change the photos and details of an existing one."
        places={[
          { label: "Products page", href: "/products" },
          { label: "Home page", href: "/" },
        ]}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/products/new" className={ui.btn}>
              <PlusIcon className="h-5 w-5" /> Add product
            </Link>
            <Link href="/admin/products/upload" className={ui.btn2}>
              Upload Excel
            </Link>
            <a href="/api/admin/product-sheet" download data-toast="Downloading your products as Excel…" className={ui.btn2}>
              <DownloadIcon className="h-4 w-4" /> Download Excel
            </a>
          </div>
        }
      />

      {searchParams.saved && (
        <div className={`${ui.success} mb-5 flex flex-wrap items-center justify-between gap-3`}>
          <span className="inline-flex items-center gap-2 font-semibold">
            <CheckIcon className="h-5 w-5 shrink-0" /> Saved. It can take up to a minute to show on the live website.
          </span>
          <a href="/products" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            See the Products page <ExternalIcon className="h-4 w-4" />
          </a>
        </div>
      )}

      <PhotoGuide className="mb-6" />

      <form action="/admin" className="relative mb-4 flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-burgundy/70" />
          <input name="q" defaultValue={q} placeholder="Search by name or code" className={`${ui.input} !pl-12`} aria-label="Search products" />
        </div>
        <button type="submit" className={ui.btn2}>
          Search
        </button>
      </form>

      <p className="mb-3 text-sm text-burgundy/70">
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
        <ul className="overflow-hidden rounded-2xl border border-burgundy/15 bg-bone shadow-sm">
          {data.items.map((p) => {
            const hidden = p.visible === false;
            const image = p.photo || p.fallbackImage;
            return (
              <li key={p._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-burgundy/15 p-3 last:border-b-0 sm:p-4">
                <Link href={`/admin/products/${p._id}`} className={`flex min-w-0 flex-1 basis-64 items-center gap-3.5 ${hidden ? "opacity-60" : ""}`}>
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-burgundy/[0.06] sm:h-[4.5rem] sm:w-[4.5rem]">
                    {image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb(image, 160)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 block text-base font-semibold leading-snug text-burgundy">{p.name}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-burgundy/70">
                      {p.category ? <span className="rounded-full bg-burgundy/[0.08] px-2.5 py-0.5 text-xs font-semibold text-burgundy">{p.category}</span> : <span>No category</span>}
                      {p.sku && <span className="truncate">{p.sku}</span>}
                      {hidden && <span className="rounded-full bg-burgundy/10 px-2 py-0.5 text-xs font-semibold text-burgundy/70">Hidden from website</span>}
                      {p.inStock === false && <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-900">Out of stock</span>}
                    </span>
                  </span>
                </Link>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {!hidden && (
                    <a href={productPath(p)} target="_blank" rel="noreferrer" className={`${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`} aria-label={`View ${p.name} on the website`}>
                      <ExternalIcon className="h-4 w-4" /> <span className="max-sm:sr-only">View</span>
                    </a>
                  )}
                  <Link href={`/admin/products/${p._id}`} className={`${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`}>
                    <PencilIcon className="h-4 w-4" /> Edit
                  </Link>
                  <ToggleVisible id={p._id} visible={!hidden} />
                  <DuplicateProduct id={p._id} />
                  <DeleteProduct id={p._id} name={p.name} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className="mt-5 flex items-center justify-between gap-3" aria-label="Pages">
          {page > 1 ? (
            <Link href={link(page - 1)} className={ui.btn2}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-burgundy/70">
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
