"use client";

/**
 * The cart lives in the browser (localStorage), so it works before logging in and survives a reload.
 * It is only sent to the server at checkout. Every tab sees the same cart.
 */
import { useSyncExternalStore } from "react";
import { minPieces } from "./box";

export type CartItem = {
  slug: string;
  name: string;
  sku: string;
  /** The chosen size, or "" when the product has one size. */
  size: string;
  /** All sizes the product comes in, so the size can be changed in the cart. */
  sizes: string[];
  qty: number;
  /** Fewest pieces that can be ordered (1, unless the product needs more than one box). */
  moq: number;
  image: string;
};

const KEY = "tm_cart_v1";
const MAX_QTY = 100_000;
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;

function read(): CartItem[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(raw) ? raw.filter((i) => i && typeof i.slug === "string" && Number.isInteger(i.qty)) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Private mode or full storage: the cart still works until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: CartItem[] = [];

/** The cart's items; empty while the page is first drawn on the server. */
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const sameLine = (a: { slug: string; size: string }, b: { slug: string; size: string }) => a.slug === b.slug && a.size === b.size;
// Carts saved before boxes existed can hold a minimum of 2; a single piece is fine for those too.
const clampQty = (qty: number, moq: number) => Math.min(MAX_QTY, Math.max(minPieces(moq), Math.round(qty) || minPieces(moq)));

export const cart = {
  /** Adds a product; the same product and size already in the cart gets the quantity added. */
  add(item: Omit<CartItem, "qty"> & { qty?: number }) {
    const moq = Math.max(1, item.moq || 1);
    const qty = clampQty(item.qty ?? moq, moq);
    const items = read();
    const existing = items.find((i) => sameLine(i, item));
    write(existing ? items.map((i) => (i === existing ? { ...i, qty: clampQty(i.qty + qty, moq) } : i)) : [...items, { ...item, moq, qty }]);
  },
  setQty(line: { slug: string; size: string }, qty: number) {
    write(read().map((i) => (sameLine(i, line) ? { ...i, qty: clampQty(qty, i.moq) } : i)));
  },
  /** Changing to a size that is already in the cart merges the two lines. */
  setSize(line: { slug: string; size: string }, size: string) {
    const items = read();
    const current = items.find((i) => sameLine(i, line));
    if (!current || current.size === size) return;
    const other = items.find((i) => sameLine(i, { slug: line.slug, size }));
    if (other) {
      write(items.filter((i) => i !== current).map((i) => (i === other ? { ...i, qty: clampQty(i.qty + current.qty, i.moq) } : i)));
    } else {
      write(items.map((i) => (i === current ? { ...i, size } : i)));
    }
  },
  remove(line: { slug: string; size: string }) {
    write(read().filter((i) => !sameLine(i, line)));
  },
  clear() {
    write([]);
  },
};

export const cartCount = (items: CartItem[]) => items.length;
