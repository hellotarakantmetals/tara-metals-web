"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Cart, CartLine, Money } from "@/lib/shopify/types";

export type AddItemInput = {
  merchandiseId: string;
  quantity?: number;
  productTitle: string;
  productHandle: string;
  productId: string;
  variantTitle: string;
  sku?: string;
  price: Money;
  image?: { url: string; altText?: string | null } | null;
};

type CartContextValue = {
  cart: Cart | null;
  isOpen: boolean;
  isLoading: boolean;
  isShopifyLive: boolean;
  error: string | null;
  totalQuantity: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: AddItemInput) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  clearError: () => void;
};

const LOCAL_CART_KEY = "tm_preview_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

function recalculateLocalCart(lines: CartLine[]): Cart {
  const currencyCode = lines[0]?.merchandise.price.currencyCode || process.env.NEXT_PUBLIC_STORE_CURRENCY || "INR";
  let subtotal = 0;
  let totalQuantity = 0;

  const updatedLines = lines.map((line) => {
    const unit = Number.parseFloat(line.merchandise.price.amount) || 0;
    const lineTotal = unit * line.quantity;
    subtotal += lineTotal;
    totalQuantity += line.quantity;
    return {
      ...line,
      cost: {
        amountPerQuantity: line.merchandise.price,
        totalAmount: { amount: lineTotal.toFixed(2), currencyCode },
      },
    };
  });

  return {
    id: "local-preview-cart",
    checkoutUrl: "",
    totalQuantity,
    cost: {
      subtotalAmount: { amount: subtotal.toFixed(2), currencyCode },
      totalAmount: { amount: subtotal.toFixed(2), currencyCode },
      totalTaxAmount: null,
    },
    lines: updatedLines,
  };
}

function readLocalCart(): Cart | null {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Cart;
    return parsed && Array.isArray(parsed.lines) ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalCart(cart: Cart | null) {
  try {
    if (!cart || cart.lines.length === 0) {
      localStorage.removeItem(LOCAL_CART_KEY);
    } else {
      localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isShopifyLive, setIsShopifyLive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/cart", { cache: "no-store" });
        const data = (await res.json()) as { configured: boolean; cart: Cart | null };
        if (!active) return;

        if (data.configured) {
          setIsShopifyLive(true);
          setCart(data.cart);
        } else {
          setIsShopifyLive(false);
          setCart(readLocalCart());
        }
      } catch {
        if (!active) return;
        setIsShopifyLive(false);
        setCart(readLocalCart());
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(
    async (item: AddItemInput) => {
      setError(null);
      setIsLoading(true);
      const quantity = Math.max(1, item.quantity ?? 1);

      try {
        if (isShopifyLive) {
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ merchandiseId: item.merchandiseId, quantity }),
          });
          const data = (await res.json()) as { cart?: Cart; error?: string };
          if (!res.ok || !data.cart) {
            throw new Error(data.error || "Could not add item to Shopify cart.");
          }
          setCart(data.cart);
          setIsOpen(true);
          return;
        }

        // Local preview cart when Shopify credentials are still placeholders
        setCart((prev) => {
          const existing = prev?.lines ?? [];
          const match = existing.find((l) => l.merchandise.id === item.merchandiseId);
          const nextLines: CartLine[] = match
            ? existing.map((l) =>
                l.merchandise.id === item.merchandiseId ? { ...l, quantity: l.quantity + quantity } : l
              )
            : [
                ...existing,
                {
                  id: `local-line-${item.merchandiseId}`,
                  quantity,
                  cost: {
                    amountPerQuantity: item.price,
                    totalAmount: item.price,
                  },
                  merchandise: {
                    id: item.merchandiseId,
                    title: item.variantTitle,
                    sku: item.sku,
                    price: item.price,
                    image: item.image,
                    product: {
                      id: item.productId,
                      handle: item.productHandle,
                      title: item.productTitle,
                    },
                  },
                },
              ];
          const next = recalculateLocalCart(nextLines);
          writeLocalCart(next);
          return next;
        });
        setIsOpen(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add item.");
      } finally {
        setIsLoading(false);
      }
    },
    [isShopifyLive]
  );

  const updateQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      setError(null);
      setIsLoading(true);
      try {
        if (isShopifyLive) {
          const res = await fetch("/api/cart", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lineId, quantity }),
          });
          const data = (await res.json()) as { cart?: Cart; error?: string };
          if (!res.ok || !data.cart) {
            throw new Error(data.error || "Could not update quantity.");
          }
          setCart(data.cart);
          return;
        }

        setCart((prev) => {
          const existing = prev?.lines ?? [];
          const nextLines =
            quantity <= 0
              ? existing.filter((l) => l.id !== lineId)
              : existing.map((l) => (l.id === lineId ? { ...l, quantity } : l));
          const next = nextLines.length > 0 ? recalculateLocalCart(nextLines) : null;
          writeLocalCart(next);
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update cart.");
      } finally {
        setIsLoading(false);
      }
    },
    [isShopifyLive]
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      setError(null);
      setIsLoading(true);
      try {
        if (isShopifyLive) {
          const res = await fetch("/api/cart", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lineIds: [lineId] }),
          });
          const data = (await res.json()) as { cart?: Cart; error?: string };
          if (!res.ok || !data.cart) {
            throw new Error(data.error || "Could not remove item.");
          }
          setCart(data.cart);
          return;
        }

        setCart((prev) => {
          const nextLines = (prev?.lines ?? []).filter((l) => l.id !== lineId);
          const next = nextLines.length > 0 ? recalculateLocalCart(nextLines) : null;
          writeLocalCart(next);
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to remove item.");
      } finally {
        setIsLoading(false);
      }
    },
    [isShopifyLive]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        isOpen,
        isLoading,
        isShopifyLive,
        error,
        totalQuantity: cart?.totalQuantity ?? 0,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearError,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
