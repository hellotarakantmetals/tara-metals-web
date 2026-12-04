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
  return fallbackCategories;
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
  return fallbackProducts;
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
  return fallbackProducts.find((p) => p.slug === slug);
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

/** Synchronous exports backed by local JSON for static components or fallback lookups. */
export const categories = fallbackCategories;
export const products = fallbackProducts;
export const getCategorySync = (slug: string) => fallbackCategories.find((c) => c.slug === slug);
