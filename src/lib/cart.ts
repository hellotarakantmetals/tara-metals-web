"use client";

/**
 * The cart lives in the browser (localStorage), so it works before logging in and survives a reload.
 * It is only sent to the server at checkout. Every tab sees the same cart. Quantities are whole boxes.
 */
import { useEffect, useSyncExternalStore } from "react";
import { MAX_BOXES, defaultPiecesPerBox, minBoxes, type BoxInfo } from "./box";
import { pieces } from "./format";
import { toast } from "./toast";

export type CartItem = {
  slug: string;
  name: string;
  sku: string;
  /** The chosen size, or "" when the product has one size. */
  size: string;
  /** All sizes the product comes in, so the size can be changed in the cart. */
  sizes: string[];
  boxes: number;
  piecesPerBox: number;
  /** Fewest boxes that can be ordered. */
  minBoxes: number;
  image: string;
  /** Only on a line from a cart saved when quantities were still in pieces, until its real box size is known (`sync`). */
  oldPieces?: number;
};

const KEY = "tm_cart_v2";
/** Carts saved before 30 Dec 2026, with quantities in pieces. */
const OLD_KEY = "tm_cart_v1";
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;

const isCount = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0;

function parse(key: string): Record<string, unknown>[] | null {
  const raw = JSON.parse(localStorage.getItem(key) || "null");
  return Array.isArray(raw) ? raw.filter((i) => i && typeof i.slug === "string" && typeof i.name === "string") : null;
}

/** Pieces become boxes, rounded up, so nobody ends up with less than they picked. */
function fromOldCart(): CartItem[] {
  return (parse(OLD_KEY) ?? [])
    .filter((i) => isCount(i.qty))
    .map(({ qty, moq, ...rest }) => {
      const item = rest as Omit<CartItem, "boxes" | "piecesPerBox" | "minBoxes">;
      const piecesPerBox = defaultPiecesPerBox(item.name);
      const min = minBoxes(Number(moq), piecesPerBox);
      return { ...item, sizes: Array.isArray(item.sizes) ? item.sizes : [], piecesPerBox, minBoxes: min, boxes: Math.max(min, Math.ceil((qty as number) / piecesPerBox)), oldPieces: qty as number };
    });
}

function read(): CartItem[] {
  if (cache) return cache;
  try {
    const saved = parse(KEY) as CartItem[] | null;
    cache = saved ? saved.filter((i) => isCount(i.boxes) && isCount(i.piecesPerBox) && isCount(i.minBoxes)) : fromOldCart();
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    localStorage.removeItem(OLD_KEY);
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

const never = () => () => {};
/** False until the browser's saved cart can be read, so a page doesn't say "Your cart is empty" before it has looked. */
export const useCartReady = () => useSyncExternalStore(never, () => true, () => false);

const sameLine = (a: { slug: string; size: string }, b: { slug: string; size: string }) => a.slug === b.slug && a.size === b.size;

/** The line with a new number of boxes, kept between the product's minimum and the limit. */
const withBoxes = (item: CartItem, n: number): CartItem => ({
  ...item,
  boxes: Math.min(MAX_BOXES, Math.max(item.minBoxes, Math.round(n) || item.minBoxes)),
  oldPieces: undefined,
});

export const cart = {
  /** Adds a product; the same product and size already in the cart gets the boxes added. */
  add(item: CartItem) {
    const items = read();
    const existing = items.find((i) => sameLine(i, item));
    // The product as it is on the website now replaces what was saved earlier.
    write(existing ? items.map((i) => (i === existing ? withBoxes(item, i.boxes + item.boxes) : i)) : [...items, withBoxes(item, item.boxes)]);
  },
  setBoxes(line: { slug: string; size: string }, n: number) {
    write(read().map((i) => (sameLine(i, line) ? withBoxes(i, n) : i)));
  },
  /** Changing to a size that is already in the cart merges the two lines. */
  setSize(line: { slug: string; size: string }, size: string) {
    const items = read();
    const current = items.find((i) => sameLine(i, line));
    if (!current || current.size === size) return;
    const other = items.find((i) => sameLine(i, { slug: line.slug, size }));
    if (other) {
      write(items.filter((i) => i !== current).map((i) => (i === other ? withBoxes(i, i.boxes + current.boxes) : i)));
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
  /** Brings saved lines up to date with the box size and minimum the shop has set now. Returns the products whose box size changed. */
  sync(live: Record<string, BoxInfo>): CartItem[] {
    const items = read();
    const changed: CartItem[] = [];
    let same = true;
    const next = items.map((i) => {
      const now = live[i.slug];
      if (!now || (!i.oldPieces && now.piecesPerBox === i.piecesPerBox && now.minBoxes === i.minBoxes)) return i;
      same = false;
      const line = withBoxes({ ...i, ...now }, i.oldPieces ? Math.ceil(i.oldPieces / now.piecesPerBox) : i.boxes);
      if (now.piecesPerBox !== i.piecesPerBox) changed.push(line);
      return line;
    });
    if (!same) write(next);
    return changed;
  },
};

/** On the cart and checkout pages: `live` has the box size of every product, as set in the admin. */
export function useLiveBoxes(live: Record<string, BoxInfo>) {
  useEffect(() => {
    for (const i of cart.sync(live)) toast.info(`${i.name}: 1 box is now ${pieces(i.piecesPerBox)}`, `box:${i.slug}`);
  }, [live]);
}
