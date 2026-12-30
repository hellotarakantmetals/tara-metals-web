import categoriesData from "@/data/categories.json";
import productsData from "@/data/products.json";
import {
  getShopifyCollections,
  getShopifyProductByHandle,
  getShopifyProducts,
  isShopifyConfigured,
} from "./shopify/client";
import {
  mapFallbackCategory,
  mapFallbackProduct,
  type FallbackCategoryJson,
  type FallbackProductJson,
} from "./shopify/mappers";
import type { StoreCollection, StoreProduct } from "./shopify/types";
import { boxInfo, type BoxInfo } from "./box";
import { getSanityCategories, getSanityProducts } from "./content";

export type Category = StoreCollection;
export type Product = StoreProduct;

const fallbackCategories: StoreCollection[] = (categoriesData as FallbackCategoryJson[]).map(mapFallbackCategory);
const fallbackProducts: StoreProduct[] = (productsData as FallbackProductJson[]).map(mapFallbackProduct);

export async function getCategories(): Promise<StoreCollection[]> {
  if (isShopifyConfigured()) {
    try {
      const collections = await getShopifyCollections();
      if (collections.length > 0) return collections;
    } catch (error) {
      console.error("[catalog] Failed to load Shopify collections, using fallback data:", error);
    }
  }
  return (await getSanityCategories()) ?? fallbackCategories;
}

/**
 * Categories that have at least one product. Empty ones stay in the admin but are hidden from visitors until a product is added.
 * Each one gets a photo of one of its own products (the client's real photos first) for the round category icons.
 */
export async function getShopCategories(): Promise<StoreCollection[]> {
  const [cats, prods] = await Promise.all([getCategories(), getProducts()]);
  return cats
    .filter((c) => prods.some((p) => p.category === c.slug))
    .map((c) => {
      const withPhoto = prods.filter((p) => p.category === c.slug && p.photo);
      const best =
        withPhoto.find((p) => p.photo?.startsWith("/images/real")) ?? withPhoto.find((p) => !p.photo?.startsWith("http")) ?? withPhoto[0];
      return { ...c, photo: c.photo ?? best?.photo };
    });
}

export async function getProducts(): Promise<StoreProduct[]> {
  if (isShopifyConfigured()) {
    try {
      const products = await getShopifyProducts();
      if (products.length > 0) return products;
    } catch (error) {
      console.error("[catalog] Failed to load Shopify products, using fallback data:", error);
    }
  }
  return (await getSanityProducts()) ?? fallbackProducts;
}

/** The box size and minimum order of every product, by slug: what the cart and new orders are counted with. */
export async function getBoxInfo(): Promise<Record<string, BoxInfo>> {
  return Object.fromEntries((await getProducts()).map((p) => [p.slug, boxInfo(p)]));
}

export async function getProduct(slug: string): Promise<StoreProduct | undefined> {
  if (isShopifyConfigured()) {
    try {
      const product = await getShopifyProductByHandle(slug);
      if (product) return product;
    } catch (error) {
      console.error(`[catalog] Failed to load Shopify product "${slug}", checking fallback:`, error);
    }
  }
  const sanityProducts = await getSanityProducts();
  return (sanityProducts ?? fallbackProducts).find((p) => p.slug === slug);
}

export async function getFeaturedProducts(limit = 8): Promise<StoreProduct[]> {
  const all = await getProducts();
  const tagged = all.filter((p) => p.featured);
  return (tagged.length > 0 ? tagged : all).slice(0, limit);
}

export async function getRelatedProducts(product: StoreProduct, n = 4): Promise<StoreProduct[]> {
  const all = await getProducts();
  const sameCategory = all.filter((x) => x.category === product.category && x.slug !== product.slug);
  if (sameCategory.length >= n) return sameCategory.slice(0, n);
  const others = all.filter((x) => x.slug !== product.slug && !sameCategory.some((s) => s.slug === x.slug));
  return [...sameCategory, ...others].slice(0, n);
}

/** Products like the ones in an order: same categories first, then any others, never the ordered ones. */
export async function getProductsLike(slugs: string[], n = 4): Promise<StoreProduct[]> {
  const all = await getProducts();
  const ordered = new Set(slugs);
  const cats = new Set(all.filter((p) => ordered.has(p.slug)).map((p) => p.category));
  const rest = all.filter((p) => !ordered.has(p.slug));
  return [...rest.filter((p) => cats.has(p.category)), ...rest.filter((p) => !cats.has(p.category))].slice(0, n);
}

/** Synchronous exports backed by local JSON for static components or fallback lookups. */
export const categories = fallbackCategories;
export const products = fallbackProducts;
export const getCategorySync = (slug: string) => fallbackCategories.find((c) => c.slug === slug);
