import { MAX_PIECES_PER_BOX } from "./box";

/**
 * Turns the rows of the shop's products sheet (Excel or CSV) into products. Used in the browser to read the file and
 * again on the server to check what was sent, so both always follow the same rules.
 *
 * Columns are found by their heading, in any order, so the shop's own sheet works as it is:
 *   Sr. No. · Title or Name · Description or Specification · Category · Metal · Sizes · Unit · Pieces per box · MOQ · Color · Product code
 * Only the name column is required.
 *
 * Rows are forgiving, because the sheet is typed by hand:
 *   - the heading row doesn't have to be the first row, and empty rows and columns are skipped;
 *   - the same product on several rows (one row per size) becomes one product with all the sizes;
 *   - a row with no name but a size, directly under a product, adds that size to it;
 *   - sizes can be separated with commas or "/" ("7, 8, 9" or "S/M/L");
 *   - "2 pc", "2 pcs" and "2" are all 2 pieces, for the box as well as the minimum order.
 */

export const UNITS = ["inch", "cm", "kg", "litre"] as const;

export type SheetProduct = {
  name: string;
  category: string;
  description: string;
  metal: string;
  sizes: string;
  unit: string;
  /** Pieces; 0 when the sheet doesn't say. */
  moq: number;
  /** Also 0 when the sheet doesn't say. */
  piecesPerBox: number;
  color: string;
  sku: string;
  /** The sheet rows it came from, for messages ("row 4"). */
  rows: number[];
};

type Field = Exclude<keyof SheetProduct, "rows">;
type CountField = "moq" | "piecesPerBox";
type TextField = Exclude<Field, CountField>;

export const LIMITS: Record<TextField, number> = {
  name: 160,
  category: 80,
  description: 4000,
  metal: 80,
  sizes: 200,
  unit: 20,
  color: 80,
  sku: 60,
};

export const FIELD_LABELS: Record<Field, string> = {
  name: "Name",
  category: "Category",
  description: "Description",
  metal: "Metal",
  sizes: "Sizes",
  unit: "Unit",
  moq: "Minimum order",
  piecesPerBox: "Pieces per box",
  color: "Color",
  sku: "Product code",
};

/** Headings for an empty sheet the shop can download and fill in. */
export const TEMPLATE_HEADINGS = ["Sr. No.", "Title or Name", "Description or Specification", "Category", "Metal", "Sizes", "Unit", "Pieces per box", "MOQ (pieces)", "Color"];

const squash = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

function fieldForHeading(heading: string): Field | null {
  const h = squash(heading);
  if (!h) return null;
  if (["titleorname", "title", "name", "productname", "product", "nameortitle", "titlename", "item", "itemname"].includes(h)) return "name";
  if (h.startsWith("description") || h.startsWith("specification") || h === "details") return "description";
  if (h.startsWith("categor")) return "category";
  if (h === "metal" || h === "material" || h.startsWith("metal")) return "metal";
  if (h === "size" || h === "sizes" || h.startsWith("size")) return "sizes";
  if (h === "boxsize" || /^((pieces|piece|pcs|pc|units|unit|nos|qty|quantity)(per|in)?|per|in)(one|each|a)?box$/.test(h)) return "piecesPerBox";
  if (h.startsWith("unit")) return "unit";
  if (h.startsWith("moq") || h.startsWith("minimumorder") || h.startsWith("minorder")) return "moq";
  if (h === "color" || h === "colour" || h.startsWith("colo")) return "color";
  if (["productcode", "code", "sku", "itemcode"].includes(h)) return "sku";
  return null;
}

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

/** "Inches" → "inch", "LTR" → "litre". Returns "" for anything that isn't one of the shop's units. */
export function normaliseUnit(raw: string): string {
  const u = raw.toLowerCase().replace(/[^a-z"]/g, "");
  if (!u) return "";
  if (["inch", "inches", "in", '"'].includes(u)) return "inch";
  if (["cm", "cms", "centimetre", "centimeter", "centimetres", "centimeters"].includes(u)) return "cm";
  if (["kg", "kgs", "kilo", "kilos", "kilogram", "kilograms"].includes(u)) return "kg";
  if (["l", "ltr", "ltrs", "lt", "lit", "litre", "litres", "liter", "liters"].includes(u)) return "litre";
  return "";
}

/** "2 pc", "2 pcs", "2" → 2. Returns null when there is no number to read. */
export function parsePieces(raw: string): number | null {
  const m = raw.trim().match(/^(\d{1,6})(\s*(pc|pcs|piece|pieces|nos|no|units?)\.?)?$/i);
  return m ? Number.parseInt(m[1], 10) : null;
}

export function splitSizes(raw: string): string[] {
  return raw
    .split(/[,/;\n]+/)
    .map(oneLine)
    .filter(Boolean);
}

export type ParseResult = { products: SheetProduct[]; problems: string[]; headingRow: number | null };

/** Reads the products out of a sheet's rows (as text, row 1 first). */
export function parseSheetRows(rows: string[][]): ParseResult {
  const problems: string[] = [];

  // The heading row is the first one (of the first 20) with a name column in it.
  let headingIndex = -1;
  let columns: (Field | null)[] = [];
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const mapped = rows[i].map((cell) => fieldForHeading(String(cell ?? "")));
    if (mapped.includes("name")) {
      headingIndex = i;
      columns = mapped;
      break;
    }
  }
  if (headingIndex < 0) {
    return {
      products: [],
      problems: ["No “Title or Name” column was found. The sheet needs a heading row with a column called “Title or Name”."],
      headingRow: null,
    };
  }

  const byName = new Map<string, SheetProduct>();
  const products: SheetProduct[] = [];
  let previous: SheetProduct | null = null;

  for (let i = headingIndex + 1; i < rows.length; i++) {
    const rowNumber = i + 1;
    const cells: Partial<Record<Field, string>> = {};
    columns.forEach((field, c) => {
      if (!field || cells[field]) return; // the first column with a heading wins
      const value = String(rows[i][c] ?? "");
      cells[field] = field === "description" ? value.trim() : oneLine(value);
    });
    const hasAnything = Object.values(cells).some(Boolean);
    if (!hasAnything) {
      previous = null; // a blank row ends "rows below belong to the product above"
      continue;
    }

    let name = (cells.name ?? "").slice(0, LIMITS.name);
    let target: SheetProduct | null = null;

    if (!name) {
      if (previous && cells.sizes) {
        target = previous; // an extra size for the product above
        name = previous.name;
      } else {
        problems.push(`Row ${rowNumber} has no name, so it was skipped.`);
        continue;
      }
    }

    const key = name.toLowerCase();
    target ??= byName.get(key) ?? null;
    if (!target) {
      target = { name, category: "", description: "", metal: "", sizes: "", unit: "", moq: 0, piecesPerBox: 0, color: "", sku: "", rows: [] };
      byName.set(key, target);
      products.push(target);
    }
    if (!target.rows.includes(rowNumber)) target.rows.push(rowNumber);

    // Sizes from every row are added together.
    if (cells.sizes) {
      const all = splitSizes(target.sizes);
      for (const s of splitSizes(cells.sizes)) if (!all.some((a) => a.toLowerCase() === s.toLowerCase())) all.push(s);
      target.sizes = all.join(", ").slice(0, LIMITS.sizes);
    }

    if (cells.unit) {
      const unit = normaliseUnit(cells.unit);
      if (!unit) problems.push(`Row ${rowNumber}: unit “${cells.unit}” is not one of ${UNITS.join(", ")}, so it was left empty.`);
      else setOnce(target, "unit", unit, rowNumber, problems);
    }

    if (cells.moq) {
      const moq = parsePieces(cells.moq);
      if (moq === null) problems.push(`Row ${rowNumber}: MOQ “${cells.moq}” should be a number of pieces, like 2, so it was left empty.`);
      else setOnce(target, "moq", moq, rowNumber, problems);
    }

    if (cells.piecesPerBox) {
      const n = parsePieces(cells.piecesPerBox);
      if (n === null || n > MAX_PIECES_PER_BOX) problems.push(`Row ${rowNumber}: Pieces per box “${cells.piecesPerBox}” should be a number up to ${MAX_PIECES_PER_BOX}, like 2, so it was left empty.`);
      else setOnce(target, "piecesPerBox", n, rowNumber, problems);
    }

    for (const field of ["category", "description", "metal", "color", "sku"] as const) {
      const value = cells[field];
      if (value) setOnce(target, field, value.slice(0, LIMITS[field]), rowNumber, problems);
    }
    previous = target;
  }

  for (const p of products) {
    if (!p.category) problems.push(`“${p.name}” (row ${p.rows[0]}) has no category. It can update a product already on the website, but can't be added as a new one.`);
  }

  return { products, problems, headingRow: headingIndex + 1 };
}

/** Keeps the first value a product was given; a different value on a later row is reported, not used. */
function setOnce<F extends Exclude<Field, "name" | "sizes">>(p: SheetProduct, field: F, value: SheetProduct[F], row: number, problems: string[]) {
  const current = p[field];
  if (!current) {
    p[field] = value;
  } else if (String(current).toLowerCase() !== String(value).toLowerCase()) {
    problems.push(`Row ${row}: “${p.name}” has a different ${FIELD_LABELS[field].toLowerCase()} (“${value}”) than on row ${p.rows[0]} (“${current}”). The first one is used.`);
  }
}

/**
 * Server side: checks products sent from the browser and cleans them with the same rules.
 * Returns null if the request isn't a list of products.
 */
export function cleanSentProducts(input: unknown, max = 5000): SheetProduct[] | null {
  if (!Array.isArray(input) || input.length > max) return null;
  const out: SheetProduct[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") return null;
    const r = item as Record<string, unknown>;
    const count = (k: CountField, max: number) => (Number.isInteger(r[k]) && (r[k] as number) > 0 && (r[k] as number) <= max ? (r[k] as number) : 0);
    const text = (k: TextField) => (typeof r[k] === "string" ? (k === "description" ? (r[k] as string).trim() : oneLine(r[k] as string)).slice(0, LIMITS[k]) : "");
    const name = text("name");
    if (!name) return null;
    out.push({
      name,
      category: text("category"),
      description: text("description"),
      metal: text("metal"),
      sizes: splitSizes(text("sizes")).join(", ").slice(0, LIMITS.sizes),
      unit: normaliseUnit(text("unit")),
      moq: count("moq", 1_000_000),
      piecesPerBox: count("piecesPerBox", MAX_PIECES_PER_BOX),
      color: text("color"),
      sku: text("sku"),
      rows: Array.isArray(r.rows) ? r.rows.filter((n): n is number => Number.isInteger(n)).slice(0, 50) : [],
    });
  }
  return out;
}

/** A CSV with just the headings, for a fresh sheet. */
export const templateCsv = () => `${TEMPLATE_HEADINGS.map((h) => (/[",\n]/.test(h) ? `"${h.replace(/"/g, '""')}"` : h)).join(",")}\r\n`;
