/**
 * Website content. Comes from Sanity (edited at /admin) once the one-time import has been run;
 * until then, or if Sanity can't be reached, it comes from the JSON files in src/data.
 */
import { resized } from "./photo-url";
import { textDefaults } from "./site-photo-slots";
import faqsJson from "@/data/faqs.json";
import galleryJson from "@/data/gallery.json";
import reviewsJson from "@/data/reviews.json";
import { dataset, apiVersion, IMPORT_MARKER_ID, projectId } from "@/sanity/env";
import { defaultPiecesPerBox } from "./box";
import {
  mapFallbackCategory,
  mapFallbackProduct,
} from "./shopify/mappers";
import type { StoreCollection, StoreProduct } from "./shopify/types";

const endpoint =
  process.env.SANITY_QUERY_URL || `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`;

/** Returns null when the admin content isn't live yet or can't be loaded, so callers use the JSON files. */
async function query<T>(groq: string): Promise<T | null> {
  try {
    const q = `{"ready": defined(*[_id == "${IMPORT_MARKER_ID}"][0]._id), "items": ${groq}}`;
    const res = await fetch(`${endpoint}?query=${encodeURIComponent(q)}`, {
      next: { revalidate: 60, tags: ["sanity"] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { result } = (await res.json()) as { result: { ready: boolean; items: T } };
    return result.ready ? result.items : null;
  } catch (error) {
    console.error("[content] Could not load from Sanity, using local data:", error);
    return null;
  }
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** The size used on the website's pages. */
const sized = (url: string) => resized(url, 1200);

const FALLBACK_IMAGE = "/images/products/brass-thali.svg";

type RawCategory = {
  name: string | null;
  slug: string | null;
  metals: string | null;
  blurb: string | null;
  photo: string | null;
  fallbackImage: string | null;
};

export async function getSanityCategories(): Promise<StoreCollection[] | null> {
  const site = await getSitePhotos();
  const rows = await query<RawCategory[]>(
    `*[_type == "category" && defined(name)] | order(coalesce(order, 0) asc, name asc) {
      name, "slug": slug.current, metals, blurb, "photo": photo.asset->url, fallbackImage
    }`,
  );
  return (
    rows?.map((c) => ({
      ...mapFallbackCategory({
        slug: c.slug || slugify(c.name!),
        name: c.name!,
        metals: c.metals ?? "",
        blurb: c.blurb ?? "",
        image: c.fallbackImage || FALLBACK_IMAGE,
      }),
      photo: site[`category-${c.slug || slugify(c.name!)}`],
    })) ?? null
  );
}

type RawProduct = {
  _id: string;
  name: string;
  slug: string | null;
  sku: string | null;
  metal: string | null;
  sizes: string | null;
  unit: string | null;
  moq: number | null;
  piecesPerBox: number | null;
  color: string | null;
  finish: string | null;
  description: string | null;
  uses: string[] | null;
  featured: boolean | null;
  inStock: boolean | null;
  fallbackImage: string | null;
  photos: (string | null)[] | null;
  category: { name: string | null; slug: string | null } | null;
};

export async function getSanityProducts(): Promise<StoreProduct[] | null> {
  const rows = await query<RawProduct[]>(
    `*[_type == "product" && defined(name) && visible != false] | order(coalesce(order, 0) asc, _createdAt desc) {
      _id, name, "slug": slug.current, sku, metal, sizes, unit, moq, piecesPerBox, color, finish, description, uses, featured, inStock, fallbackImage,
      // Photos from the first import (17 Dec) were AI/stock stand-ins; only the owner's own uploads are shown.
      "photos": photos[defined(cloudinary) || asset->_createdAt >= "2026-12-18"]{ "url": coalesce(cloudinary, asset->url) }.url,
      "category": category->{ name, "slug": slug.current }
    }`,
  );
  return (
    rows?.map((p, index) => {
      const photos = (p.photos ?? []).filter((u): u is string => !!u).map(sized);
      const metal = p.metal ?? "";
      const mapped = mapFallbackProduct(
        {
          // Products added in the admin have no stored slug: build a readable URL from the name.
          slug: p.slug || `${slugify(p.name) || "product"}-${p._id.slice(0, 6).toLowerCase()}`,
          sku: p.sku ?? "",
          name: p.name,
          category: p.category?.slug || slugify(p.category?.name ?? "") || "products",
          metal,
          sizes: p.sizes || "On request",
          unit: p.unit ?? undefined,
          moq: p.moq ?? undefined,
          piecesPerBox: p.piecesPerBox || defaultPiecesPerBox(p.name, p.category?.name ?? ""),
          color: p.color ?? undefined,
          finish: p.finish ?? "",
          description: p.description ?? "",
          uses: p.uses ?? [],
          image: p.fallbackImage || FALLBACK_IMAGE,
          photo: photos[0],
          featured: p.featured ?? false,
        },
        index,
      );
      const available = p.inStock !== false;
      return {
        ...mapped,
        categoryName: p.category?.name ?? undefined,
        availableForSale: available,
        images: photos.length
          ? photos.map((url) => ({ url, altText: metal ? `${p.name} — ${metal}` : p.name }))
          : mapped.images,
        // No per-size photos, so the photo thumbnails on the product page control the main image.
        variants: mapped.variants.map((v) => ({ ...v, image: null, availableForSale: available })),
      };
    }) ?? null
  );
}

export type GalleryEntry = { src: string; photo?: string; square?: boolean; alt: string; caption: string; tag: string };

const REAL_PHOTOS_FROM = "2026-12-28T12:15:00Z";

export async function getGallery(): Promise<GalleryEntry[]> {
  const rows = await query<
    { photo: string | null; own: boolean | null; caption: string; alt: string | null; tag: string; square: boolean | null; fallbackImage: string | null }[]
  >(
    `*[_type == "galleryPhoto" && (defined(photo.cloudinary) || defined(photo.asset))] | order(coalesce(order, 0) asc, _createdAt desc) {
      "photo": coalesce(photo.cloudinary, photo.asset->url), "own": defined(photo.cloudinary) || photo.asset->_createdAt >= "${REAL_PHOTOS_FROM}", caption, alt, tag, square, fallbackImage
    }`,
  );
  if (!rows) return galleryJson as GalleryEntry[];
  return rows.map((g) => ({
    src: g.fallbackImage || "/images/gallery/showroom.svg",
    // Older gallery photos were stand-ins; only photos the owner uploads from now on are shown.
    photo: g.photo && g.own ? sized(g.photo) : undefined,
    square: g.square ?? false,
    alt: g.alt || g.caption,
    caption: g.caption,
    tag: g.tag,
  }));
}

export type Faq = { group: string; q: string; a: string };

export async function getFaqs(): Promise<Faq[]> {
  const rows = await query<Faq[]>(
    `*[_type == "faq" && defined(question) && defined(answer)] | order(coalesce(order, 0) asc, _createdAt desc) {
      "q": question, "a": answer, "group": coalesce(group, "General")
    }`,
  );
  return rows ?? faqsJson;
}

export type Review = { name: string; product: string; rating: number; text: string };

export async function getReviews(): Promise<Review[]> {
  const rows = await query<{ name: string; text: string; rating: number | null; product: { name: string | null; slug: string | null } | null }[]>(
    `*[_type == "review" && defined(name) && defined(text)] | order(_createdAt desc) {
      name, text, rating, "product": product->{ name, "slug": slug.current, _id }
    }`,
  );
  if (!rows) return reviewsJson;
  return rows.map((r) => {
    const p = r.product as { name: string | null; slug: string | null; _id?: string } | null;
    return {
      name: r.name,
      text: r.text,
      rating: r.rating ?? 5,
      product: p?.slug || (p?.name && p._id ? `${slugify(p.name) || "product"}-${p._id.slice(0, 6).toLowerCase()}` : ""),
    };
  });
}

/** Photos for the home page top banner, uploaded at /admin/hero. Null or empty means: use the built-in photos. */
export async function getHeroPhotos(): Promise<{ src: string; alt: string }[] | null> {
  const rows = await query<{ url: string | null; src: string | null; alt: string | null }[]>(
    `*[_type == "heroPhoto" && (defined(photo.cloudinary) || defined(photo.asset) || defined(src))] | order(coalesce(order, 0) asc, _createdAt asc) { "url": coalesce(photo.cloudinary, photo.asset->url), src, alt }`,
  );
  return rows?.filter((r) => r.url || r.src).map((r) => ({ src: r.url ? sized(r.url) : "/placeholder.svg", alt: r.alt || "Brass, copper and kansa metalware from TARA METAL" })) ?? null;
}

/** Photos the owner put in fixed spots on the website at /admin/photos, by spot id. Empty spots show the placeholder. */
export async function getSitePhotos(): Promise<Record<string, string>> {
  const rows = await query<{ slot: string; url: string | null }[]>(`*[_type == "sitePhoto" && (defined(photo.cloudinary) || defined(photo.asset))] { slot, "url": coalesce(photo.cloudinary, photo.asset->url) }`);
  return Object.fromEntries((rows ?? []).filter((r) => r.url).map((r) => [r.slot, sized(r.url!)]));
}

/** Headings the owner changed at /admin/photos, merged over the built-in wording. */
export async function getSiteTexts(): Promise<Record<string, string>> {
  const rows = await query<{ key: string; value: string | null }[]>(`*[_type == "siteText" && defined(value)] { key, value }`);
  return { ...textDefaults, ...Object.fromEntries((rows ?? []).filter((r) => r.value).map((r) => [r.key, r.value!])) };
}
