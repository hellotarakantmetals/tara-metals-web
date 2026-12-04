import {
  ADD_TO_CART_MUTATION,
  COLLECTIONS_QUERY,
  CREATE_CART_MUTATION,
  GET_CART_QUERY,
  PRODUCTS_QUERY,
  PRODUCT_BY_HANDLE_QUERY,
  REMOVE_CART_LINES_MUTATION,
  UPDATE_CART_LINES_MUTATION,
} from "./queries";
import {
  mapShopifyCart,
  mapShopifyCollection,
  mapShopifyProduct,
  type RawShopifyCart,
} from "./mappers";
import type { Cart, StoreCollection, StoreProduct } from "./types";

const PLACEHOLDER_DOMAINS = new Set(["your-store.myshopify.com", "example.myshopify.com"]);
const PLACEHOLDER_TOKENS = new Set(["your-storefront-access-token", ""]);

function getShopifyConfig() {
  const rawDomain = (process.env.SHOPIFY_STORE_DOMAIN || "").trim();
  const domain = rawDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const token = (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || "").trim();
  const apiVersion = (process.env.SHOPIFY_API_VERSION || "2025-01").trim();

  return { domain, token, apiVersion };
}

export function isShopifyConfigured(): boolean {
  const { domain, token } = getShopifyConfig();
  return (
    Boolean(domain) &&
    Boolean(token) &&
    !PLACEHOLDER_DOMAINS.has(domain) &&
    !PLACEHOLDER_TOKENS.has(token)
  );
}

type ShopifyGraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export async function shopifyFetch<T>({
  query,
  variables,
  cache,
  tags,
  revalidate,
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  tags?: string[];
  revalidate?: number;
}): Promise<T> {
  const { domain, token, apiVersion } = getShopifyConfig();
  if (!isShopifyConfigured()) {
    throw new Error("Shopify Storefront API credentials are not configured.");
  }

  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    ...(cache ? { cache } : {}),
    ...(tags || revalidate !== undefined ? { next: { ...(tags ? { tags } : {}), ...(revalidate !== undefined ? { revalidate } : {}) } } : {}),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Shopify Storefront API HTTP ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = (await res.json()) as ShopifyGraphQLResponse<T>;
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  if (!json.data) {
    throw new Error("Shopify Storefront API returned an empty data payload.");
  }

  return json.data;
}

export async function getShopifyProducts(): Promise<StoreProduct[]> {
  const data = await shopifyFetch<{
    products: { edges: { node: Parameters<typeof mapShopifyProduct>[0] }[] };
  }>({
    query: PRODUCTS_QUERY,
    variables: { first: 100 },
    tags: ["shopify-catalog"],
    revalidate: 60,
  });

  return data.products.edges.map((edge) => mapShopifyProduct(edge.node));
}

export async function getShopifyProductByHandle(handle: string): Promise<StoreProduct | null> {
  const data = await shopifyFetch<{
    product: Parameters<typeof mapShopifyProduct>[0] | null;
  }>({
    query: PRODUCT_BY_HANDLE_QUERY,
    variables: { handle },
    tags: ["shopify-catalog", `shopify-product-${handle}`],
    revalidate: 60,
  });

  return data.product ? mapShopifyProduct(data.product) : null;
}

export async function getShopifyCollections(): Promise<StoreCollection[]> {
  const data = await shopifyFetch<{
    collections: { edges: { node: Parameters<typeof mapShopifyCollection>[0] }[] };
  }>({
    query: COLLECTIONS_QUERY,
    variables: { first: 20 },
    tags: ["shopify-catalog"],
    revalidate: 60,
  });

  return data.collections.edges
    .map((edge) => mapShopifyCollection(edge.node))
    .filter((c) => c.slug !== "frontpage");
}

type CartMutationPayload = {
  cart: RawShopifyCart | null;
  userErrors: { field?: string[]; message: string }[];
};

function assertCart(payload: CartMutationPayload): Cart {
  if (payload.userErrors?.length) {
    throw new Error(payload.userErrors.map((e) => e.message).join("; "));
  }
  if (!payload.cart) {
    throw new Error("Shopify did not return a cart.");
  }
  return mapShopifyCart(payload.cart);
}

export async function getShopifyCart(cartId: string): Promise<Cart | null> {
  const data = await shopifyFetch<{ cart: RawShopifyCart | null }>({
    query: GET_CART_QUERY,
    variables: { cartId },
    cache: "no-store",
  });
  return data.cart ? mapShopifyCart(data.cart) : null;
}

export async function createShopifyCart(lines?: { merchandiseId: string; quantity: number }[]): Promise<Cart> {
  const data = await shopifyFetch<{ cartCreate: CartMutationPayload }>({
    query: CREATE_CART_MUTATION,
    variables: { lines: lines ?? [] },
    cache: "no-store",
  });
  return assertCart(data.cartCreate);
}

export async function addShopifyCartLines(
  cartId: string,
  lines: { merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesAdd: CartMutationPayload }>({
    query: ADD_TO_CART_MUTATION,
    variables: { cartId, lines },
    cache: "no-store",
  });
  return assertCart(data.cartLinesAdd);
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[]
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesUpdate: CartMutationPayload }>({
    query: UPDATE_CART_LINES_MUTATION,
    variables: { cartId, lines },
    cache: "no-store",
  });
  return assertCart(data.cartLinesUpdate);
}

export async function removeShopifyCartLines(cartId: string, lineIds: string[]): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesRemove: CartMutationPayload }>({
    query: REMOVE_CART_LINES_MUTATION,
    variables: { cartId, lineIds },
    cache: "no-store",
  });
  return assertCart(data.cartLinesRemove);
}
