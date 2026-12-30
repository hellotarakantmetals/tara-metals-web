import "server-only";
import { FIELD_LABELS, type SheetProduct } from "@/lib/sheet-import";
import { newId, published, slugify, writeClient } from "./sanity";

/** What uploading the sheet will do to one product. */
export type PlanItem = {
  name: string;
  category: string;
  sizes: string;
  unit: string;
  moq: number;
  piecesPerBox: number;
  color: string;
  rows: number[];
  status: "new" | "update" | "same" | "skip";
  /** Field names that will change (updates only). */
  changes: string[];
  /** Why it can't be added (skip only). */
  reason?: string;
  /** Already on the website but hidden: it is updated and stays hidden. */
  hidden?: boolean;
};

export type Plan = { items: PlanItem[]; newCategories: string[] };

type Existing = {
  _id: string;
  name: string;
  categoryId: string | null;
  description: string | null;
  metal: string | null;
  sizes: string | null;
  unit: string | null;
  moq: number | null;
  piecesPerBox: number | null;
  color: string | null;
  sku: string | null;
  visible: boolean | null;
};

const key = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** Works out, without changing anything, what the upload will add and change. */
async function buildPlan(products: SheetProduct[]) {
  const client = writeClient();
  const [existing, categories] = await Promise.all([
    client.fetch<Existing[]>(
      `*[_type == "product" && ${published}] | order(_createdAt asc) {
        _id, name, "categoryId": category._ref, description, metal, sizes, unit, moq, piecesPerBox, color, sku, visible
      }`,
    ),
    client.fetch<{ _id: string; name: string; slug: string | null }[]>(
      `*[_type == "category" && ${published} && defined(name)] { _id, name, "slug": slug.current }`,
    ),
  ]);

  const productByName = new Map<string, Existing>();
  for (const p of existing) if (p.name && !productByName.has(key(p.name))) productByName.set(key(p.name), p);

  // Categories are matched by name, ignoring capitals and spaces; a new name becomes a new category.
  const categoryId = new Map<string, string>();
  for (const c of categories) {
    categoryId.set(key(c.name), c._id);
    if (c.slug) categoryId.set(c.slug, c._id);
  }
  const categoryName = new Map(categories.map((c) => [c._id, key(c.name)]));
  const newCategories = new Map<string, { id: string; name: string }>();
  const resolveCategory = (name: string) => {
    const found = categoryId.get(key(name)) ?? categoryId.get(slugify(name));
    if (found) return found;
    const slug = slugify(name);
    if (!slug) return null;
    const id = `category-${slug}`;
    if (!newCategories.has(id)) newCategories.set(id, { id, name: name.trim() });
    return id;
  };

  const writes: { item: PlanItem; id?: string; fields: Record<string, unknown> }[] = [];
  const seen = new Set<string>();
  const items: PlanItem[] = products.map((p) => {
    const item: PlanItem = { name: p.name, category: p.category, sizes: p.sizes, unit: p.unit, moq: p.moq, piecesPerBox: p.piecesPerBox, color: p.color, rows: p.rows, status: "same", changes: [] };
    if (seen.has(key(p.name))) return { ...item, status: "skip", reason: "This name is already earlier in the sheet." };
    seen.add(key(p.name));
    const match = productByName.get(key(p.name));
    // Two categories can have the same name: a product already in one of them stays there.
    const sameCategory = match?.categoryId && categoryName.get(match.categoryId) === key(p.category) ? match.categoryId : null;
    const catId = sameCategory ?? (p.category ? resolveCategory(p.category) : null);

    // Only what the sheet fills in is written, so photos and anything typed in the admin are kept.
    const fields: Record<string, unknown> = {};
    if (catId) fields.category = { _type: "reference", _ref: catId };
    for (const f of ["description", "metal", "sizes", "unit", "color", "sku"] as const) if (p[f]) fields[f] = p[f];
    if (p.moq > 0) fields.moq = p.moq;
    if (p.piecesPerBox > 0) fields.piecesPerBox = p.piecesPerBox;

    if (!match) {
      if (!catId) return { ...item, status: "skip", reason: "No category, so it can't be added as a new product." };
      writes.push({ item, fields: { ...fields, name: p.name } });
      return Object.assign(item, { status: "new" as const });
    }

    if (match.name !== p.name) fields.name = p.name;
    const changes: string[] = [];
    for (const [f, value] of Object.entries(fields)) {
      const before = f === "category" ? match.categoryId : match[f as keyof Existing];
      const after = f === "category" ? catId : value;
      if ((before ?? "") !== after) changes.push(f === "category" ? FIELD_LABELS.category : FIELD_LABELS[f as keyof typeof FIELD_LABELS]);
    }
    Object.assign(item, { hidden: match.visible === false, changes, status: changes.length ? "update" : "same" });
    if (changes.length) writes.push({ item, id: match._id, fields });
    return item;
  });

  // A category that only skipped products would need isn't created.
  const used = new Set(writes.map((w) => (w.fields.category as { _ref: string } | undefined)?._ref));
  const newCats = Array.from(newCategories.values()).filter((c) => used.has(c.id));
  return { plan: { items, newCategories: newCats.map((c) => c.name) } satisfies Plan, writes, newCats };
}

export const planUpload = async (products: SheetProduct[]) => (await buildPlan(products)).plan;

/** Adds and updates the products, in batches so a big sheet doesn't hit Sanity's limits. */
export async function applyUpload(products: SheetProduct[]) {
  const { plan, writes, newCats } = await buildPlan(products);
  const client = writeClient();

  if (newCats.length) {
    const tx = client.transaction();
    for (const c of newCats) tx.createIfNotExists({ _id: c.id, _type: "category", name: c.name, slug: { _type: "slug", current: c.id.slice("category-".length) }, order: 100 });
    await tx.commit();
  }

  let added = 0;
  let updated = 0;
  for (let i = 0; i < writes.length; i += 100) {
    const tx = client.transaction();
    for (const w of writes.slice(i, i + 100)) {
      if (w.id) {
        tx.patch(w.id, { set: w.fields });
        updated++;
      } else {
        const _id = newId("product");
        tx.create({
          _id,
          _type: "product",
          ...w.fields,
          visible: true,
          inStock: true,
          featured: false,
          photos: [],
          // Stored once, so the product's web address stays the same even if it is renamed later.
          slug: { _type: "slug", current: `${slugify(String(w.fields.name)) || "product"}-${_id.slice(-5)}` },
        });
        added++;
      }
    }
    await tx.commit();
  }
  return { added, updated, newCategories: plan.newCategories, plan };
}
