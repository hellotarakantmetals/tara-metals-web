import { pieces } from "./format";

/**
 * One box is the standard minimum order (MOQ). It holds any two pieces, of the same product or of different ones,
 * so boxes are counted over the whole cart or order and never per product.
 */
export const BOX_SIZE = 2;

export type Unit = "box" | "piece";

export const BOX_NOTE = `1 box contains any ${BOX_SIZE} pieces, of the same product or different ones.`;

export const boxes = (n: number) => `${n} ${n === 1 ? "box" : "boxes"}`;

/**
 * The fewest pieces a buyer can add. A single piece is allowed next to the box, unless the shop has set
 * a minimum bigger than one box on the product.
 */
export const minPieces = (moq?: number) => (moq && moq > BOX_SIZE ? moq : 1);

/** The fewest boxes a buyer can add. */
export const minBoxes = (moq?: number) => Math.ceil(minPieces(moq) / BOX_SIZE);

/** Pieces in a cart or order. */
export const totalQty = (items: { qty: number }[]) => items.reduce((n, i) => n + i.qty, 0);

/** How many more pieces fill the last box; 0 when every box is full. */
export const missingPieces = (total: number) => (BOX_SIZE - (total % BOX_SIZE)) % BOX_SIZE;

/** 1 → "1 piece", 2 → "1 box (2 pieces)", 3 → "1 box + 1 piece (3 pieces)". */
export function qtyText(qty: number): string {
  const full = Math.floor(qty / BOX_SIZE);
  const loose = qty % BOX_SIZE;
  if (!full) return pieces(qty);
  return `${boxes(full)}${loose ? ` + ${pieces(loose)}` : ""} (${pieces(qty)})`;
}
