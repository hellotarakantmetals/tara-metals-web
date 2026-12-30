import { defaultPiecesPerBox } from "../box";
import type {
  Cart,
  CartLine,
  Money,
  ProductVariant,
  ShopifyImage,
  StoreCollection,
  StoreProduct,
} from "./types";

type Edge<T> = { node: T };

type RawShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  availableForSale: boolean;
  tags: string[];
  productType?: string;
  featuredImage?: ShopifyImage | null;
  images?: { edges: Edge<ShopifyImage>[] };
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  options?: { id: string; name: string; values: string[] }[];
  variants?: { edges: Edge<ProductVariant>[] };
  collections?: { edges: Edge<{ handle: string; title: string }>[] };
  metal?: { value: string } | null;
  finish?: { value: string } | null;
  sizes?: { value: string } | null;
  uses?: { value: string } | null;
  skuMeta?: { value: string } | null;
};

type RawShopifyCollection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image?: ShopifyImage | null;
  metals?: { value: string } | null;
};

export type RawShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount?: Money | null;
  };
  lines: {
    edges: Edge<CartLine>[];
  };
};

export type FallbackProductJson = {
  slug: string;
  sku: string;
  name: string;
  category: string;
  metal: string;
  sizes: string;
  unit?: string;
  moq?: number;
  piecesPerBox?: number;
  color?: string;
  finish: string;
  description: string;
  uses: string[];
  image: string;
  photo?: string;
  featured?: boolean;
};

export type FallbackCategoryJson = {
  slug: string;
  name: string;
  metals: string;
  blurb: string;
  image: string;
};

const DEFAULT_CURRENCY = process.env.NEXT_PUBLIC_STORE_CURRENCY || "INR";

const CATEGORY_BASE_PRICE: Record<string, number> = {
  cookware: 1650,
  kitchenware: 750,
  idols: 2250,
  pooja: 650,
};

function parseUses(raw?: string | null): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      // fall through to comma-separated parsing
    }
  }
  return trimmed
    .split(/[,|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function inferMetalFromTags(tags: string[], fallback = "Brass / Copper / Kansa"): string {
  const lower = tags.map((t) => t.toLowerCase());
  if (lower.some((t) => t.includes("kansa"))) return "Kansa (bronze)";
  if (lower.some((t) => t.includes("copper"))) return "Pure Copper";
  if (lower.some((t) => t.includes("brass"))) return "Brass";
  if (lower.some((t) => t.includes("bronze"))) return "Bronze";
  return fallback;
}

export function mapShopifyProduct(node: RawShopifyProduct): StoreProduct {
  const images = node.images?.edges.map((e) => e.node) ?? [];
  const variants = node.variants?.edges.map((e) => e.node) ?? [];
  const primaryCollection = node.collections?.edges[0]?.node;
  const firstVariant = variants[0];

  const category = primaryCollection?.handle ?? (node.productType?.toLowerCase() || "products");
  const sku = node.skuMeta?.value || firstVariant?.sku || node.handle.toUpperCase();
  const metal = node.metal?.value || inferMetalFromTags(node.tags);
  const finish = node.finish?.value || "Artisan Handcrafted";
  const sizes =
    node.sizes?.value ||
    (variants.length > 1
      ? variants.map((v) => v.title).join(", ")
      : firstVariant?.title && firstVariant.title !== "Default Title"
        ? firstVariant.title
        : "Standard");
  const uses = parseUses(node.uses?.value);

  const primaryPhoto = node.featuredImage?.url || images[0]?.url;

  return {
    id: node.id,
    slug: node.handle,
    sku,
    name: node.title,
    category,
    categoryName: primaryCollection?.title,
    metal,
    sizes,
    piecesPerBox: defaultPiecesPerBox(node.title, primaryCollection?.title ?? node.productType),
    finish,
    description: node.description,
    uses: uses.length > 0 ? uses : ["Home & kitchen", "Festive gifting", "Temples & hospitality"],
    image: primaryPhoto || "/images/products/brass-thali.svg",
    photo: primaryPhoto,
    images,
    featured: node.tags.some((t) => t.toLowerCase() === "featured"),
    availableForSale: node.availableForSale,
    priceRange: node.priceRange,
    options: node.options ?? [],
    variants,
    tags: node.tags,
  };
}

export function mapShopifyCollection(node: RawShopifyCollection): StoreCollection {
  return {
    id: node.id,
    slug: node.handle,
    name: node.title,
    metals: node.metals?.value || "Brass · Copper · Kansa",
    blurb: node.description || `Explore our handcrafted ${node.title.toLowerCase()} collection.`,
    image: node.image?.url || "/images/products/brass-thali.svg",
    photo: node.image?.url,
  };
}

export function mapShopifyCart(raw: RawShopifyCart): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    cost: raw.cost,
    lines: raw.lines.edges.map((e) => e.node),
  };
}

const isPlainNumber = (s: string) => /^\d+(\.\d+)?$/.test(s);

/** Adds the unit to a plain-number size ("7" + "inch" → "7 inch"). Sizes like S/M/L or "1 L" are left as they are. */
const withUnit = (size: string, unit?: string) => (unit && isPlainNumber(size) ? `${size} ${unit}` : size);

/** The sizes line shown to customers: "7, 8, 9, 10 inch" when every size is a plain number, else each size as typed. */
function describeSizes(sizes: string, unit?: string): string {
  const parts = sizes.split(",").map((s) => s.trim()).filter(Boolean);
  if (!unit || parts.length === 0) return sizes;
  return parts.every(isPlainNumber) ? `${parts.join(", ")} ${unit}` : parts.map((s) => withUnit(s, unit)).join(", ");
}

function parseFallbackSizes(sizes: string): string[] {
  if (sizes.includes(",")) {
    return sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  const rangeMatch = sizes.match(/^(\d+)\s*([a-zA-Z"']+)\s+to\s+(\d+)\s*([a-zA-Z"']+)?$/i);
  if (rangeMatch) {
    const start = Number.parseInt(rangeMatch[1], 10);
    const end = Number.parseInt(rangeMatch[3], 10);
    const unit = rangeMatch[4] || rangeMatch[2];
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
      const mid = Math.round((start + end) / 2);
      return Array.from(new Set([`${start} ${unit}`, `${mid} ${unit}`, `${end} ${unit}`]));
    }
  }
  return [sizes];
}

export function mapFallbackProduct(raw: FallbackProductJson, index: number): StoreProduct {
  const base = CATEGORY_BASE_PRICE[raw.category] ?? 1200;
  const unit = raw.unit?.trim() || undefined;
  const variantNames = parseFallbackSizes(raw.sizes).map((s) => withUnit(s, unit));
  const stepIncrement = Math.round(base * 0.25);
  const basePrice = base + (index % 5) * 150;

  const variants: ProductVariant[] = variantNames.map((sizeLabel, idx) => {
    const amount = basePrice + idx * stepIncrement;
    const compareAmount = idx === 0 ? amount + Math.round(amount * 0.12) : null;
    const skuSuffix = variantNames.length > 1 ? `-${idx + 1}` : "";
    return {
      id: `local-variant-${raw.slug}-${idx}`,
      title: sizeLabel,
      sku: `${raw.sku}${skuSuffix}`,
      availableForSale: true,
      quantityAvailable: 25,
      price: { amount: String(amount), currencyCode: DEFAULT_CURRENCY },
      compareAtPrice: compareAmount ? { amount: String(compareAmount), currencyCode: DEFAULT_CURRENCY } : null,
      selectedOptions: [{ name: "Size", value: sizeLabel }],
      image: raw.photo ? { url: raw.photo, altText: raw.name } : { url: raw.image, altText: raw.name },
    };
  });

  const minAmount = variants[0].price;
  const maxAmount = variants[variants.length - 1].price;
  const images: ShopifyImage[] = [
    ...(raw.photo ? [{ url: raw.photo, altText: `${raw.name} — ${raw.metal}` }] : []),
    { url: raw.image, altText: `${raw.name} — ${raw.metal}` },
  ];

  return {
    id: `local-product-${raw.slug}`,
    slug: raw.slug,
    sku: raw.sku,
    name: raw.name,
    category: raw.category,
    metal: raw.metal,
    sizes: describeSizes(raw.sizes, unit),
    unit,
    moq: raw.moq && raw.moq > 0 ? raw.moq : undefined,
    piecesPerBox: raw.piecesPerBox || defaultPiecesPerBox(raw.name, raw.category),
    color: raw.color?.trim() || undefined,
    finish: raw.finish,
    description: raw.description,
    uses: raw.uses,
    image: raw.image,
    photo: raw.photo,
    images,
    featured: raw.featured,
    availableForSale: true,
    priceRange: {
      minVariantPrice: minAmount,
      maxVariantPrice: maxAmount,
    },
    options: [
      {
        id: `local-option-${raw.slug}`,
        name: "Size",
        values: variantNames,
      },
    ],
    variants,
    tags: [raw.category, raw.metal, ...(raw.featured ? ["featured"] : [])],
  };
}

export function mapFallbackCategory(raw: FallbackCategoryJson): StoreCollection {
  return {
    id: `local-collection-${raw.slug}`,
    slug: raw.slug,
    name: raw.name,
    metals: raw.metals,
    blurb: raw.blurb,
    image: raw.image,
  };
}
