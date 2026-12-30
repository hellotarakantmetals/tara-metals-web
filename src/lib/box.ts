import { pieces } from "./format";

/**
 * Buyers order in whole boxes, everywhere on the website. How many pieces are in a box is set per product in the
 * admin ("Pieces in one box"), and so is the minimum order, in pieces. Everything a buyer sees is worked out from
 * those two numbers here.
 */

/** For products where the shop hasn't filled in "Pieces in one box": a bottle is a box by itself, anything else comes in twos. */
export const defaultPiecesPerBox = (name: string, category = "") => (/\bbottles?\b/i.test(`${name} ${category.replace(/-/g, " ")}`) ? 1 : 2);

export const MAX_PIECES_PER_BOX = 1000;
export const MAX_BOXES = 100_000;

export type BoxInfo = { piecesPerBox: number; minBoxes: number };

/** "1 box" / "2 boxes" */
export const boxes = (n: number) => `${n} ${n === 1 ? "box" : "boxes"}`;

/** "2 boxes (4 pieces)" */
export const boxesOf = (n: number, piecesPerBox: number) => `${boxes(n)} (${pieces(n * piecesPerBox)})`;

/** The fewest boxes a buyer can order: the minimum in pieces, rounded up to whole boxes, and never less than one box. */
export const minBoxes = (moq: number | null | undefined, piecesPerBox: number) => Math.max(1, Math.ceil((moq || 0) / piecesPerBox));

export const boxInfo = (p: { piecesPerBox: number; moq?: number }): BoxInfo => ({ piecesPerBox: p.piecesPerBox, minBoxes: minBoxes(p.moq, p.piecesPerBox) });

/** "3 boxes (5 pieces)" for a whole cart, each product counted with its own box size. */
export function totalText(items: { boxes: number; piecesPerBox: number }[]) {
  const total = items.reduce((t, i) => ({ boxes: t.boxes + i.boxes, pieces: t.pieces + i.boxes * i.piecesPerBox }), { boxes: 0, pieces: 0 });
  return `${boxes(total.boxes)} (${pieces(total.pieces)})`;
}
