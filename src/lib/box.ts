import { pieces } from "./format";

/** Products are packed in boxes of two of the same product, and one box is the standard minimum order (MOQ). */
export const BOX_SIZE = 2;

export type Unit = "box" | "piece";

export const BOX_NOTE = `1 box contains ${BOX_SIZE} pieces of the same product.`;

export const boxes = (n: number) => `${n} ${n === 1 ? "box" : "boxes"}`;

/**
 * The fewest pieces a buyer can add. A single piece is allowed next to the box, unless the shop has set
 * a minimum bigger than one box on the product.
 */
export const minPieces = (moq?: number) => (moq && moq > BOX_SIZE ? moq : 1);

/** The fewest boxes a buyer can add. */
export const minBoxes = (moq?: number) => Math.ceil(minPieces(moq) / BOX_SIZE);

/** 1 → "1 piece", 2 → "1 box (2 pieces)", 3 → "1 box + 1 piece (3 pieces)". */
export function qtyText(qty: number): string {
  const full = Math.floor(qty / BOX_SIZE);
  const loose = qty % BOX_SIZE;
  if (!full) return pieces(qty);
  return `${boxes(full)}${loose ? ` + ${pieces(loose)}` : ""} (${pieces(qty)})`;
}
