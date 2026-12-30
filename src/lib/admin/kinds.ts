import "server-only";
import crypto from "node:crypto";
import { MAX_PIECES_PER_BOX } from "@/lib/box";

/** What the admin can add, change or remove, and how each field in the request is checked before it is saved. */
type Spec = {
  key: string;
  label: string;
  as: "line" | "area" | "bool" | "stars" | "count" | "photo" | "photos" | "list" | "category";
  required?: boolean;
  max?: number;
};

export type KindName = "products" | "gallery" | "faqs" | "reviews" | "categories" | "hero";

type Kind = { type: string; prefix: string; deletable: boolean; specs: Spec[] };

export const kinds: Record<KindName, Kind> = {
  products: {
    type: "product",
    prefix: "product",
    deletable: true, // the admin asks for confirmation before deleting
    specs: [
      { key: "name", label: "Product name", as: "line", required: true, max: 160 },
      { key: "photos", label: "Photos", as: "photos" },
      { key: "categoryId", label: "Category", as: "category", required: true },
      { key: "sku", label: "Product code", as: "line", max: 60 },
      { key: "metal", label: "Metal", as: "line", max: 80 },
      { key: "sizes", label: "Sizes", as: "line", max: 200 },
      { key: "unit", label: "Unit", as: "line", max: 20 },
      { key: "piecesPerBox", label: "Pieces in one box", as: "count", max: MAX_PIECES_PER_BOX },
      { key: "moq", label: "Minimum order", as: "count" },
      { key: "color", label: "Color", as: "line", max: 80 },
      { key: "finish", label: "Finish", as: "line", max: 120 },
      { key: "description", label: "Description", as: "area", max: 4000 },
      { key: "uses", label: "Good for", as: "list" },
      { key: "visible", label: "Show on website", as: "bool" },
      { key: "inStock", label: "In stock", as: "bool" },
      { key: "featured", label: "Featured", as: "bool" },
    ],
  },
  gallery: {
    type: "galleryPhoto",
    prefix: "gallery",
    deletable: true,
    specs: [
      { key: "photo", label: "Photo", as: "photo", required: true },
      { key: "caption", label: "Caption", as: "line", required: true, max: 160 },
      { key: "tag", label: "Group", as: "line", required: true, max: 60 },
      { key: "square", label: "Has text or a logo", as: "bool" },
    ],
  },
  faqs: {
    type: "faq",
    prefix: "faq",
    deletable: true,
    specs: [
      { key: "question", label: "Question", as: "line", required: true, max: 300 },
      { key: "answer", label: "Answer", as: "area", required: true, max: 4000 },
      { key: "group", label: "Section", as: "line", required: true, max: 80 },
    ],
  },
  reviews: {
    type: "review",
    prefix: "review",
    deletable: true,
    specs: [
      { key: "name", label: "Customer name", as: "line", required: true, max: 120 },
      { key: "text", label: "What they said", as: "area", required: true, max: 1500 },
      { key: "rating", label: "Stars", as: "stars" },
    ],
  },
  hero: {
    type: "heroPhoto",
    prefix: "hero",
    deletable: true,
    specs: [
      { key: "photo", label: "Photo", as: "photo" },
      { key: "src", label: "Built-in photo", as: "line", max: 500 }, // the website's own photos, before the owner replaces them
      { key: "alt", label: "What the photo shows", as: "line", max: 160 },
      { key: "order", label: "Position", as: "count" },
    ],
  },
  categories: {
    type: "category",
    prefix: "category",
    deletable: true, // only when no product uses it (checked in the delete route)
    specs: [{ key: "name", label: "Category name", as: "line", required: true, max: 80 }],
  },
};

export const isKind = (v: string): v is KindName => Object.hasOwn(kinds, v);

const ASSET_ID = /^image-[A-Za-z0-9]+-\d+x\d+-[a-z0-9]+$/;
const image = (assetId: string) => ({ _type: "image", asset: { _type: "reference", _ref: assetId } });

type Result = { ok: true; fields: Record<string, unknown> } | { ok: false; error: string };

/**
 * Turns the request body into the fields to store. Unknown keys are ignored. When creating, required
 * fields must be present; when updating, only the fields that were sent are changed.
 */
export function parseBody(kind: KindName, body: unknown, creating: boolean): Result {
  if (!body || typeof body !== "object") return { ok: false, error: "Nothing was sent." };
  const input = body as Record<string, unknown>;
  const fields: Record<string, unknown> = {};

  for (const spec of kinds[kind].specs) {
    const sent = spec.key in input && input[spec.key] !== undefined;
    if (!sent) {
      if (creating && spec.required) return { ok: false, error: `Please fill in “${spec.label}”.` };
      continue;
    }
    const value = input[spec.key];
    const missing = { ok: false as const, error: `Please fill in “${spec.label}”.` };

    switch (spec.as) {
      case "line":
      case "area": {
        if (typeof value !== "string") return { ok: false, error: `“${spec.label}” is not valid.` };
        const clean = (spec.as === "line" ? value.replace(/\s+/g, " ") : value).trim().slice(0, spec.max ?? 500);
        if (spec.required && !clean) return missing;
        fields[spec.key] = clean;
        break;
      }
      case "bool":
        if (typeof value !== "boolean") return { ok: false, error: `“${spec.label}” is not valid.` };
        fields[spec.key] = value;
        break;
      case "stars": {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 1 || n > 5) return { ok: false, error: "Stars must be from 1 to 5." };
        fields[spec.key] = n;
        break;
      }
      case "count": {
        // Empty means "not set", stored as 0.
        const n = value === "" || value === null ? 0 : Number(value);
        const max = spec.max ?? 1_000_000;
        if (!Number.isInteger(n) || n < 0 || n > max) return { ok: false, error: `“${spec.label}” must be a whole number, ${max.toLocaleString("en-IN")} at most.` };
        fields[spec.key] = n;
        break;
      }
      case "list": {
        const parts = (Array.isArray(value) ? value : String(value).split(","))
          .map((v) => String(v).trim())
          .filter(Boolean)
          .slice(0, 20);
        fields[spec.key] = parts;
        break;
      }
      case "category":
        if (typeof value !== "string" || !value) return missing;
        fields.category = { _type: "reference", _ref: value };
        break;
      case "photo": {
        const id = (value as { assetId?: unknown } | null)?.assetId;
        if (typeof id !== "string" || !ASSET_ID.test(id)) return missing;
        fields[spec.key] = image(id);
        break;
      }
      case "photos": {
        if (!Array.isArray(value)) return { ok: false, error: "Photos are not valid." };
        const ids = value.map((v) => (v as { assetId?: unknown })?.assetId);
        if (ids.length > 20 || ids.some((id) => typeof id !== "string" || !ASSET_ID.test(id))) {
          return { ok: false, error: "One of the photos is not valid. Please add it again." };
        }
        fields[spec.key] = (ids as string[]).map((id) => ({ ...image(id), _key: crypto.randomBytes(5).toString("hex") }));
        break;
      }
    }
  }
  return { ok: true, fields };
}

/** Document ids are built from a kind prefix, so one kind can never be used to touch another kind's documents. */
export const idMatchesKind = (kind: KindName, id: string) =>
  new RegExp(`^${kinds[kind].prefix}-[A-Za-z0-9_-]+$`).test(id);
