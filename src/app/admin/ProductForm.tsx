"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type PhotoRef } from "./client";
import PhotoPicker from "./PhotoPicker";
import { ui } from "./ui";

export type ProductFormValues = {
  name: string;
  categoryId: string;
  photos: PhotoRef[];
  metal: string;
  sku: string;
  sizes: string;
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
  finish: "",
  description: "",
  uses: "",
  inStock: true,
  featured: false,
  visible: true,
};

const NEW_CATEGORY = "__new__";

export default function ProductForm({
  id,
  initial,
  categories: initialCategories,
  metals,
}: {
  id?: string;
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

  async function createCategory() {
    if (!newCategory.trim()) return;
    setAddingCategory(true);
    setError("");
    const res = await api<{ id: string; name: string }>("POST", "/api/admin/categories", { name: newCategory });
    setAddingCategory(false);
    if (!res.ok) return setError(res.error);
    setCategories((all) => (all.some((c) => c.id === res.data.id) ? all : [...all, { id: res.data.id, name: res.data.name }]));
    set("categoryId", res.data.id);
    setNewCategory("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!v.name.trim()) return setError("Please type the product name.");
    if (!v.categoryId || choosingNewCategory) return setError("Please choose a category.");

    setSaving(true);
    const body = { ...v, photos: v.photos.map((p) => ({ assetId: p.assetId })) };
    const res = id ? await api("PUT", `/api/admin/products/${id}`, body) : await api("POST", "/api/admin/products", body);
    if (!res.ok) {
      setSaving(false);
      return setError(res.error);
    }
    router.push("/admin?saved=1");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <div>
        <Link href="/admin" className="text-[15px] font-semibold text-burgundy">
          ← All products
        </Link>
        <h1 className="mt-2 text-3xl">{id ? "Edit product" : "Add a product"}</h1>
      </div>

      <section className={ui.card}>
        <h2 className="mb-1 text-lg font-semibold text-fg">Photos</h2>
        <p className={`${ui.hint} mb-3 !mt-0`}>The first photo is the one customers see first.</p>
        <PhotoPicker photos={v.photos} onChange={(photos) => set("photos", photos)} onBusyChange={setUploading} />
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

      <details className={ui.card} open={Boolean(v.sku || v.sizes || v.finish || v.description || v.uses)}>
        <summary className="cursor-pointer text-lg font-semibold text-fg">More details (optional)</summary>
        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="description" className={ui.label}>
              Description
            </label>
            <textarea id="description" value={v.description} onChange={(e) => set("description", e.target.value)} rows={4} className={ui.input} maxLength={4000} />
          </div>
          <div>
            <label htmlFor="sizes" className={ui.label}>
              Sizes
            </label>
            <input id="sizes" value={v.sizes} onChange={(e) => set("sizes", e.target.value)} className={ui.input} maxLength={200} />
            <p className={ui.hint}>Separate with commas: 1 L, 2 L, 5 L</p>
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
        <h2 className="mb-2 text-lg font-semibold text-fg">On the website</h2>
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
              <span className="block text-base font-semibold text-fg">{label}</span>
              <span className="block text-sm text-fg/60">{hint}</span>
            </span>
          </label>
        ))}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-fg/15 bg-canvas/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto max-w-3xl space-y-2">
          {error && (
            <p className={ui.error} role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={saving || uploading} className={`${ui.btn} w-full`}>
            {saving ? "Saving…" : uploading ? "Wait for the photos to upload…" : "Save to website"}
          </button>
        </div>
      </div>
    </form>
  );
}
