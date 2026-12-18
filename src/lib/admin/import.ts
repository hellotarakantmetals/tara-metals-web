import "server-only";
import categories from "@/data/categories.json";
import faqs from "@/data/faqs.json";
import gallery from "@/data/gallery.json";
import products from "@/data/products.json";
import { IMPORT_MARKER_ID } from "@/sanity/env";
import { refreshWebsite, writeClient } from "./sanity";

// Category tiles on the home page use a photo of one of the category's own products, so categories carry no photo of their own.
const categoryPhotos: Record<string, string> = {};

type Step = { id: string; label: string; build: () => Promise<Record<string, unknown> & { _type: string }> };

export type ImportProgress = {
  total: number;
  copied: number;
  failed: number;
  /** True when time ran out and the caller should call again to carry on. */
  more: boolean;
  done: boolean;
  problems: string[];
};

/**
 * One-time copy of the content that is on the website today (src/data/*.json) into Sanity.
 * Safe to run again: anything already copied is skipped, so later edits are never overwritten.
 * Works in time-limited chunks because hosting platforms stop long requests; call again while `more` is true.
 * The marker document is only created when everything copied, which is what switches the website over.
 */
export async function importExistingContent(origin: string, budgetMs = 40_000): Promise<ImportProgress> {
  const client = writeClient();
  const problems: string[] = [];

  async function upload(path: string) {
    const res = await fetch(new URL(path, origin));
    if (!res.ok) throw new Error(`could not read the photo ${path} (${res.status})`);
    const contentType = res.headers.get("content-type")?.split(";")[0] || undefined;
    const asset = await client.assets.upload("image", Buffer.from(await res.arrayBuffer()), {
      filename: path.split("/").pop(),
      contentType,
    });
    return { _type: "image" as const, asset: { _type: "reference" as const, _ref: asset._id } };
  }

  /** A missing photo shouldn't stop the whole import; it is reported at the end instead. */
  const tryPhoto = async (path: string | undefined, label: string) => {
    if (!path) return undefined;
    try {
      return await upload(path);
    } catch (e) {
      problems.push(`Photo skipped for ${label}: ${e instanceof Error ? e.message : String(e)}`);
      return undefined;
    }
  };

  const steps: Step[] = [
    ...categories.map((c, i): Step => ({
      id: `category-${c.slug}`,
      label: `category “${c.name}”`,
      build: async () => ({
        _type: "category",
        name: c.name,
        metals: c.metals,
        blurb: c.blurb,
        fallbackImage: c.image,
        order: i + 1,
        slug: { _type: "slug", current: c.slug },
        photo: await tryPhoto(categoryPhotos[c.slug], `category “${c.name}”`),
      }),
    })),
    ...products.map((p, i): Step => ({
      id: `product-${p.slug}`,
      label: `product “${p.name}”`,
      build: async () => {
        const photo = await tryPhoto((p as { photo?: string }).photo, `product “${p.name}”`);
        return {
          _type: "product",
          name: p.name,
          sku: p.sku,
          metal: p.metal,
          sizes: p.sizes,
          finish: p.finish,
          description: p.description,
          uses: p.uses,
          featured: Boolean((p as { featured?: boolean }).featured),
          visible: true,
          inStock: true,
          fallbackImage: p.image,
          order: i + 1,
          slug: { _type: "slug", current: p.slug },
          category: { _type: "reference", _ref: `category-${p.category}` },
          photos: photo ? [{ ...photo, _key: "main" }] : [],
        };
      },
    })),
    ...gallery.map((g, i): Step => ({
      id: `gallery-photo-${i + 1}`,
      label: `gallery photo “${g.caption}”`,
      build: async () => ({
        _type: "galleryPhoto",
        photo: await upload((g as { photo?: string }).photo ?? g.src),
        caption: g.caption,
        alt: g.alt,
        tag: g.tag,
        square: Boolean((g as { square?: boolean }).square),
        fallbackImage: g.src,
        order: i + 1,
      }),
    })),
    ...faqs.map((f, i): Step => ({
      id: `faq-${i + 1}`,
      label: `FAQ “${f.q}”`,
      build: async () => ({ _type: "faq", question: f.q, answer: f.a, group: f.group, order: i + 1 }),
    })),
  ];

  const existing = new Set(await client.fetch<string[]>(`*[_id in $ids]._id`, { ids: steps.map((s) => s.id) }));
  const todo = steps.filter((s) => !existing.has(s.id));
  const started = Date.now();
  let imported = 0;
  let failed = 0;
  let attempted = 0;

  for (const step of todo) {
    if (Date.now() - started > budgetMs) break;
    attempted++;
    try {
      await client.createIfNotExists({ ...(await step.build()), _id: step.id });
      imported++;
    } catch (e) {
      failed++;
      problems.push(`Could not copy ${step.label}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  const more = attempted < todo.length;
  const done = !more && failed === 0;
  if (done) {
    await client.createIfNotExists({ _id: IMPORT_MARKER_ID, _type: "importMarker" });
    refreshWebsite();
  }
  return { total: steps.length, copied: steps.length - todo.length + imported, failed, more, done, problems };
}
