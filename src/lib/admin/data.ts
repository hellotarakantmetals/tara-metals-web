import "server-only";
import { redirect } from "next/navigation";
import { IMPORT_MARKER_ID } from "@/sanity/env";
import { isAdmin } from "./auth";
import { photoProjection } from "./photos";
import { published, writeClient, type PhotoRef } from "./sanity";

/** Pages call this first: anyone who isn't logged in is sent to the login screen. Always `await` it. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export const PAGE_SIZE = 30;

/** The website address of a product, built the same way the public site builds it. */
export const productPath = (p: { _id: string; name: string; slug?: string | null }) =>
  `/products/${p.slug || `${(p.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "product"}-${p._id.slice(0, 6).toLowerCase()}`}`;

export type ProductRow = {
  _id: string;
  name: string;
  slug: string | null;
  sku: string | null;
  visible: boolean | null;
  inStock: boolean | null;
  fallbackImage: string | null;
  photo: string | null;
  category: string | null;
};

export const isImported = () =>
  writeClient().fetch<boolean>(`defined(*[_id == $id][0]._id)`, { id: IMPORT_MARKER_ID });

export async function listProducts(q: string, page: number) {
  const filter = `_type == "product" && ${published} && ($q == "" || name match $m || sku match $m)`;
  const from = (page - 1) * PAGE_SIZE;
  return writeClient().fetch<{ total: number; items: ProductRow[] }>(
    `{
      "total": count(*[${filter}]),
      "items": *[${filter}] | order(coalesce(order, 0) asc, _createdAt desc) [$from...$to] {
        _id, name, "slug": slug.current, sku, visible, inStock, fallbackImage,
        "photo": coalesce(photos[0].cloudinary, photos[0].asset->url),
        "category": category->name
      }
    }`,
    { q, m: `${q}*`, from, to: from + PAGE_SIZE },
  );
}

export type ProductExport = Pick<ProductRow, "_id" | "name" | "slug" | "sku" | "visible" | "inStock" | "category"> &
  Pick<ProductDetail, "metal" | "sizes" | "unit" | "moq" | "piecesPerBox" | "color" | "finish" | "description" | "uses" | "featured"> & {
    photos: string[] | null;
    _createdAt: string;
    _updatedAt: string;
  };

/** Every product with all its details, in the same order as the Products page, for the Excel download. */
export const listAllProducts = () =>
  writeClient().fetch<ProductExport[]>(
    `*[_type == "product" && ${published}] | order(coalesce(order, 0) asc, _createdAt desc) {
      _id, _createdAt, _updatedAt, name, "slug": slug.current, sku, metal, sizes, unit, moq, piecesPerBox, color, finish, description, uses, visible, inStock, featured,
      "category": category->name,
      "photos": photos[defined(cloudinary) || defined(asset)]{ "url": coalesce(cloudinary, asset->url) }.url
    }`,
  );

export type ProductDetail = {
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
  visible: boolean | null;
  inStock: boolean | null;
  featured: boolean | null;
  categoryId: string | null;
  photos: ({ _key: string } & PhotoRef)[] | null;
};

export const getProduct = (id: string) =>
  writeClient().fetch<ProductDetail | null>(
    `*[_id == $id && _type == "product"][0] {
      _id, name, "slug": slug.current, sku, metal, sizes, unit, moq, piecesPerBox, color, finish, description, uses, visible, inStock, featured,
      "categoryId": category._ref,
      "photos": photos[defined(cloudinary) || defined(asset)] { _key, "assetId": coalesce(cloudinary, asset._ref), "url": coalesce(cloudinary, asset->url) }
    }`,
    { id },
  );

export const getCategories = () =>
  writeClient().fetch<{ id: string; name: string }[]>(
    `*[_type == "category" && ${published} && defined(name)] | order(coalesce(order, 0) asc, name asc) { "id": _id, name }`,
  );

/** Metals already used on products, offered as suggestions so spelling stays the same. */
export const getMetals = () =>
  writeClient().fetch<string[]>(`array::unique(*[_type == "product" && ${published} && defined(metal) && metal != ""].metal) | order(@)`);

export type Entry = Record<string, unknown> & { _id: string };

export const listGallery = () =>
  writeClient().fetch<Entry[]>(
    `*[_type == "galleryPhoto" && ${published}] | order(coalesce(order, 0) asc, _createdAt desc) {
      _id, caption, tag, square, fallbackImage, ${photoProjection("photo")}
    }`,
  );

export const listHero = () =>
  writeClient().fetch<{ _id: string; alt?: string; order?: number; src?: string; photo: { assetId: string; url: string } | null }[]>(
    `*[_type == "heroPhoto" && ${published}] | order(coalesce(order, 0) asc, _createdAt asc) {
      _id, alt, order, src, ${photoProjection("photo")}
    }`,
  );

export const listFaqs = () =>
  writeClient().fetch<Entry[]>(
    `*[_type == "faq" && ${published}] | order(coalesce(order, 0) asc, _createdAt desc) { _id, question, answer, group }`,
  );

export const listReviews = () =>
  writeClient().fetch<Entry[]>(`*[_type == "review" && ${published}] | order(_createdAt desc) { _id, name, text, rating }`);
