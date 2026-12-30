"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_PIECES_PER_BOX, boxes, boxesOf, defaultPiecesPerBox, minBoxes } from "@/lib/box";
import { pieces } from "@/lib/format";
import { toast } from "@/lib/toast";
import { ExternalIcon, ImageIcon } from "./AdminIcons";
import { api, thumb, type PhotoRef } from "./client";
import PhotoGuide from "./PhotoGuide";
import PhotoPicker from "./PhotoPicker";
import { ui } from "./ui";

export type ProductFormValues = {
  name: string;
  categoryId: string;
  photos: PhotoRef[];
  metal: string;
  sku: string;
  sizes: string;
  unit: string;
  /** Typed as text so the box can be empty; saved as a whole number of pieces. */
  moq: string;
  /** As text too; empty means the usual box size for this kind of product. */
  piecesPerBox: string;
  color: string;
  finish: string;
  description: string;
  uses: string;
  inStock: boolean;
  featured: boolean;
  visible: boolean;
};

export const emptyProduct: ProductFormValues = {
  name: "",
  categoryId: "",
  photos: [],
  metal: "",
  sku: "",
  sizes: "",
  unit: "",
  moq: "",
  piecesPerBox: "",
  color: "",
  finish: "",
  description: "",
  uses: "",
  inStock: true,
  featured: false,
  visible: true,
};

const NEW_CATEGORY = "__new__";

/** The units the shop measures sizes in. */
const UNITS = ["inch", "cm", "kg", "litre"];

/** A whole number typed in a field: 0 when it is empty, null when it isn't a whole number. */
const whole = (text: string) => (/^\d*$/.test(text.trim()) ? Number(text) : null);

/** The shop types pieces; this shows what customers will see in boxes. */
function BoxFields({ v, categoryName, set }: { v: ProductFormValues; categoryName?: string; set: (key: "piecesPerBox" | "moq", value: string) => void }) {
  const usual = defaultPiecesPerBox(v.name, categoryName);
  const typed = whole(v.piecesPerBox);
  const moq = whole(v.moq);
  const perBox = typed || usual;
  const valid = typed !== null && typed <= MAX_PIECES_PER_BOX && moq !== null;
  const min = minBoxes(moq, perBox);
  return (
    <section className={ui.card}>
      <h2 className="mb-1 text-lg font-semibold text-burgundy">Boxes and minimum order</h2>
      <p className={`${ui.hint} mb-4 !mt-0`}>Customers order in boxes. Type the pieces here and the website works out the boxes.</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="piecesPerBox" className={ui.label}>
            Pieces in one box
          </label>
          <input
            id="piecesPerBox"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PIECES_PER_BOX}
            step={1}
            value={v.piecesPerBox}
            onChange={(e) => set("piecesPerBox", e.target.value)}
            className={ui.input}
            placeholder={String(usual)}
          />
          <p className={ui.hint}>If you leave this empty, it is 1 for bottles and 2 for everything else.</p>
        </div>
        <div>
          <label htmlFor="moq" className={ui.label}>
            Minimum order (pieces)
          </label>
          <input
            id="moq"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={v.moq}
            onChange={(e) => set("moq", e.target.value)}
            className={ui.input}
            placeholder={String(perBox)}
          />
          <p className={ui.hint}>If you leave this empty, it is one box.</p>
        </div>
      </div>
      {valid && (
        <p className="mt-4 rounded-xl bg-burgundy/[0.06] px-4 py-3 text-[15px] text-burgundy" aria-live="polite">
          Customers see: <b>1 box = {pieces(perBox)}</b>, minimum order <b>{boxesOf(min, perBox)}</b>. If they order {boxes(min + 1)}, that is {pieces((min + 1) * perBox)}.
          {moq > 0 && moq % perBox !== 0 && (
            <span className="mt-1 block text-sm text-amber-900">
              {pieces(moq)} doesn&apos;t fill whole boxes, so the minimum is rounded up to {boxesOf(min, perBox)}.
            </span>
          )}
        </p>
      )}
    </section>
  );
}

/** Shows the product the way a customer will see it, and where on the website it will appear. */
function ProductPreview({ v, categoryName, viewHref }: { v: ProductFormValues; categoryName?: string; viewHref?: string }) {
  const photo = v.photos[0];
  return (
    <aside className="lg:sticky lg:top-6" aria-label="Preview">
      <p className="mb-2 text-sm font-semibold text-burgundy/70">How it will look on your website</p>
      <div className="overflow-hidden rounded-2xl border border-burgundy/20 bg-bone shadow-sm">
        <div className="p-4">
          <div className="relative aspect-square overflow-hidden bg-burgundy/[0.06]">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb(photo.url, 600)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-burgundy/50">
                <ImageIcon className="h-10 w-10" />
                <span className="text-sm">Your photo appears here</span>
              </div>
            )}
            {!v.inStock && <span className="absolute left-2 top-2 rounded-full bg-marigold px-2.5 py-1 text-xs font-semibold text-burgundy">Out of stock</span>}
          </div>
          <p className={`mt-3 text-center text-[15px] ${v.name.trim() ? "text-burgundy" : "text-burgundy/50"}`}>{v.name.trim() || "Product name"}</p>
          <p className="mt-0.5 text-center text-sm text-burgundy/70">{v.metal.trim() || "Metal"}</p>
        </div>
      </div>

      <div className="mt-3 space-y-2 rounded-2xl border border-burgundy/15 bg-bone p-4 text-sm text-burgundy/80">
        <p className="font-semibold text-burgundy">Where customers will find it</p>
        {v.visible ? (
          <ul className="space-y-1.5">
            <li className="flex gap-2">
              <span aria-hidden>📍</span>
              <span>
                <b>Products page</b>, under <b>{categoryName ? `“${categoryName}”` : "the category you choose"}</b>
              </span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden>📍</span>
              <span>
                <b>Home page</b>, in the <b>{categoryName ? `“${categoryName}”` : "category"}</b> and <b>All</b> lists
              </span>
            </li>
            {v.featured && (
              <li className="flex gap-2">
                <span aria-hidden>⭐</span>
                <span>Featured, so it is shown early on the home page</span>
              </li>
            )}
          </ul>
        ) : (
          <p className="rounded-lg bg-burgundy/[0.06] px-3 py-2 font-semibold text-burgundy/70">Hidden: customers will not see this product anywhere.</p>
        )}
        {viewHref && v.visible && (
          <a href={viewHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 pt-1 font-semibold text-burgundy underline underline-offset-2">
            Open its page on the website <ExternalIcon className="h-4 w-4" />
          </a>
        )}
      </div>
    </aside>
  );
}

export default function ProductForm({
  id,
  initial,
  categories: initialCategories,
  metals,
  viewHref,
}: {
  id?: string;
  /** The product's own page on the website (editing only). */
  viewHref?: string;
  initial: ProductFormValues;
  categories: { id: string; name: string }[];
  metals: string[];
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [categories, setCategories] = useState(initialCategories);
  const [newCategory, setNewCategory] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => setV((all) => ({ ...all, [key]: value }));
  const choosingNewCategory = v.categoryId === NEW_CATEGORY;

  /** Shown above the save button as well, so it stays until it is fixed. */
  function fail(text: string) {
    setError(text);
    toast.error(text, "product");
  }

  async function createCategory() {
    if (!newCategory.trim()) return;
    setAddingCategory(true);
    setError("");
    const res = await api<{ id: string; name: string }>("POST", "/api/admin/categories", { name: newCategory });
    setAddingCategory(false);
    if (!res.ok) return fail(res.error);
    setCategories((all) => (all.some((c) => c.id === res.data.id) ? all : [...all, { id: res.data.id, name: res.data.name }]));
    set("categoryId", res.data.id);
    setNewCategory("");
    toast.success(`Category “${res.data.name}” added`, "product");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!v.name.trim()) return fail("Please type the product name.");
    if (!v.categoryId || choosingNewCategory) return fail("Please choose a category.");
    const perBox = whole(v.piecesPerBox);
    if (perBox === null || perBox > MAX_PIECES_PER_BOX) return fail(`Pieces in one box must be a whole number up to ${MAX_PIECES_PER_BOX}, for example 2.`);
    if (whole(v.moq) === null) return fail("Minimum order must be a whole number of pieces, for example 2.");

    setSaving(true);
    const body = { ...v, photos: v.photos.map((p) => ({ assetId: p.assetId })) };
    const res = id ? await api("PUT", `/api/admin/products/${id}`, body) : await api("POST", "/api/admin/products", body);
    if (!res.ok) {
      setSaving(false);
      return fail(res.error);
    }
    toast.success(`Saved “${v.name.trim()}”`, "product");
    router.push("/admin?saved=1");
    router.refresh();
  }

  return (
    <form onSubmit={save} noValidate>
      <div className="mb-6">
        <Link href="/admin" className="text-[15px] font-semibold text-burgundy">
          ← All products
        </Link>
        <h1 className="mt-2 text-[1.9rem] leading-tight sm:text-4xl">{id ? "Edit product" : "Add a product"}</h1>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_21rem]">
      <div className="min-w-0 space-y-6">
      <section className={ui.card}>
        <h2 className="mb-1 text-lg font-semibold text-burgundy">Photos</h2>
        <p className={`${ui.hint} mb-3 !mt-0`}>The first photo is the one customers see first. Best size: square, 1200 × 1200 px, with the product in the centre.</p>
        <PhotoPicker photos={v.photos} onChange={(photos) => set("photos", photos)} onBusyChange={setUploading} downloadName={id ? v.name : undefined} />
        <PhotoGuide name={v.name} metal={v.metal} className="mt-5" />
      </section>

      <section className={`${ui.card} space-y-5`}>
        <div>
          <label htmlFor="name" className={ui.label}>
            Product name
          </label>
          <input id="name" value={v.name} onChange={(e) => set("name", e.target.value)} className={ui.input} placeholder="For example Brass Kadhai with Kalai" maxLength={160} />
        </div>

        <div>
          <label htmlFor="category" className={ui.label}>
            Category
          </label>
          <select id="category" value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={ui.input}>
            <option value="">Choose a category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value={NEW_CATEGORY}>＋ Add a new category…</option>
          </select>
          {choosingNewCategory && (
            <div className="mt-3 flex gap-2">
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    createCategory();
                  }
                }}
                className={ui.input}
                placeholder="Name of the new category"
                aria-label="New category name"
                maxLength={80}
              />
              <button type="button" onClick={createCategory} disabled={addingCategory || !newCategory.trim()} className={ui.btn2}>
                {addingCategory ? "Adding…" : "Add"}
              </button>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="metal" className={ui.label}>
            Metal
          </label>
          <input id="metal" value={v.metal} onChange={(e) => set("metal", e.target.value)} list="metals" className={ui.input} placeholder="For example Brass, Pure Copper, Kansa" maxLength={80} />
          <datalist id="metals">
            {metals.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>
      </section>

      <BoxFields v={v} categoryName={categories.find((c) => c.id === v.categoryId)?.name} set={set} />

      <details className={ui.card} open={Boolean(v.sku || v.sizes || v.unit || v.color || v.finish || v.description || v.uses)}>
        <summary className="cursor-pointer text-lg font-semibold text-burgundy">More details (optional)</summary>
        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="description" className={ui.label}>
              Description
            </label>
            <textarea id="description" value={v.description} onChange={(e) => set("description", e.target.value)} rows={4} className={ui.input} maxLength={4000} />
          </div>
          <div className="grid gap-5 sm:grid-cols-[1fr_10rem]">
            <div>
              <label htmlFor="sizes" className={ui.label}>
                Sizes
              </label>
              <input id="sizes" value={v.sizes} onChange={(e) => set("sizes", e.target.value)} className={ui.input} placeholder="7, 8, 9, 10" maxLength={200} />
              <p className={ui.hint}>Separate with commas: 7, 8, 9, 10 or S, M, L</p>
            </div>
            <div>
              <label htmlFor="unit" className={ui.label}>
                Unit
              </label>
              <select id="unit" value={v.unit} onChange={(e) => set("unit", e.target.value)} className={ui.input}>
                <option value="">No unit</option>
                {[...UNITS, ...(v.unit && !UNITS.includes(v.unit) ? [v.unit] : [])].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="color" className={ui.label}>
              Color
            </label>
            <input id="color" value={v.color} onChange={(e) => set("color", e.target.value)} className={ui.input} placeholder="For example Gold, Antique" maxLength={80} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="sku" className={ui.label}>
                Product code
              </label>
              <input id="sku" value={v.sku} onChange={(e) => set("sku", e.target.value)} className={ui.input} placeholder="TM-CW-01" maxLength={60} />
            </div>
            <div>
              <label htmlFor="finish" className={ui.label}>
                Finish
              </label>
              <input id="finish" value={v.finish} onChange={(e) => set("finish", e.target.value)} className={ui.input} placeholder="Hand-hammered" maxLength={120} />
            </div>
          </div>
          <div>
            <label htmlFor="uses" className={ui.label}>
              Good for
            </label>
            <input id="uses" value={v.uses} onChange={(e) => set("uses", e.target.value)} className={ui.input} />
            <p className={ui.hint}>Separate with commas: Home kitchens, Temples, Gifting</p>
          </div>
        </div>
      </details>

      <section className={`${ui.card} space-y-1`}>
        <h2 className="mb-2 text-lg font-semibold text-burgundy">On the website</h2>
        {(
          [
            ["visible", "Show this product on the website", "Turn off to hide it without deleting it."],
            ["inStock", "In stock", "Turn off to show “out of stock”."],
            ["featured", "Featured product", "Shown first on the home page."],
          ] as const
        ).map(([key, label, hint]) => (
          <label key={key} className="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl px-1 py-2.5">
            <input type="checkbox" checked={v[key]} onChange={(e) => set(key, e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-burgundy" />
            <span>
              <span className="block text-base font-semibold text-burgundy">{label}</span>
              <span className="block text-sm text-burgundy/70">{hint}</span>
            </span>
          </label>
        ))}
      </section>
      </div>

      <ProductPreview
        v={v}
        categoryName={categories.find((c) => c.id === v.categoryId)?.name}
        viewHref={viewHref}
      />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-burgundy/15 bg-bone/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="space-y-2 lg:px-6">
          {error && (
            <p className={ui.error}>{error}</p>
          )}
          <button type="submit" disabled={saving || uploading} className={`${ui.btn} w-full`}>
            {saving ? "Saving…" : uploading ? "Wait for the photos to upload…" : "Save to website"}
          </button>
        </div>
      </div>
    </form>
  );
}
