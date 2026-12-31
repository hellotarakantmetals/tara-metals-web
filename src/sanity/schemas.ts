import { HelpCircleIcon, ImagesIcon, PackageIcon, StarIcon, TagIcon } from "@sanity/icons";
import { defineArrayMember, defineField, defineType } from "sanity";

/** Set by the import so existing content keeps its current order and URLs. Not shown to the shop owner. */
const order = defineField({ name: "order", type: "number", hidden: true, initialValue: 0 });
const slug = defineField({ name: "slug", type: "slug", hidden: true });
/** Address of a photo kept in Cloudinary; the website uses it instead of the Sanity photo. Set by /admin. */
const cloudinary = defineField({ name: "cloudinary", title: "Cloudinary address", type: "url", readOnly: true });
const fallbackImage = defineField({ name: "fallbackImage", type: "string", hidden: true });

const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  icon: PackageIcon,
  fieldsets: [
    { name: "details", title: "Product details", options: { columns: 2 } },
    { name: "display", title: "On the website", options: { columns: 3 } },
  ],
  fields: [
    defineField({ name: "name", title: "Product name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "photos",
      title: "Photos",
      description: "The first photo is the main one. Drag to change the order.",
      type: "array",
      of: [defineArrayMember({ type: "image", fields: [cloudinary] })],
      options: { layout: "grid" },
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      validation: (r) => r.required(),
    }),
    defineField({ name: "sku", fieldset: "details", title: "Product code", description: "For example TM-CW-01", type: "string" }),
    defineField({ name: "metal", fieldset: "details", title: "Metal", description: "For example Brass, Pure Copper, Kansa", type: "string" }),
    defineField({ name: "sizes", fieldset: "details", title: "Sizes", description: "Separate with commas: 7, 8, 9, 10 or S, M, L", type: "string" }),
    defineField({
      name: "unit",
      fieldset: "details",
      title: "Unit",
      description: "What the sizes are measured in",
      type: "string",
      options: { list: ["inch", "cm", "kg", "litre"] },
    }),
    defineField({
      name: "piecesPerBox",
      fieldset: "details",
      title: "Pieces in one box",
      description: "Customers order in boxes. Empty means 1 for bottles and 2 for everything else.",
      type: "number",
      validation: (r) => r.integer().min(0).max(1000),
    }),
    defineField({ name: "moq", fieldset: "details", title: "Minimum order (pieces)", type: "number", validation: (r) => r.integer().min(0) }),
    defineField({ name: "color", fieldset: "details", title: "Color", description: "For example Gold, Silver, Antique", type: "string" }),
    defineField({ name: "finish", fieldset: "details", title: "Finish", description: "For example Hand-hammered", type: "string" }),
    defineField({ name: "description", title: "Description", type: "text", rows: 4 }),
    defineField({
      name: "uses",
      title: "Good for",
      description: "For example Home kitchens, Temples, Gifting",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "visible", fieldset: "display", title: "Show on the website", type: "boolean", initialValue: true }),
    defineField({ name: "inStock", fieldset: "display", title: "In stock", type: "boolean", initialValue: true }),
    defineField({ name: "featured", fieldset: "display", title: "Featured product", type: "boolean", initialValue: false }),
    order,
    slug,
    fallbackImage,
  ],
  preview: {
    select: { title: "name", sku: "sku", category: "category.name", media: "photos.0", visible: "visible" },
    prepare: ({ title, sku, category, media, visible }) => ({
      title: visible === false ? `${title} (hidden)` : title,
      subtitle: [sku, category].filter(Boolean).join(" · "),
      media,
    }),
  },
});

const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({ name: "name", title: "Category name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "photo", title: "Photo", type: "image", fields: [cloudinary] }),
    defineField({ name: "metals", title: "Metals", description: "For example Brass · Copper · Kansa", type: "string" }),
    defineField({ name: "blurb", title: "Short description", type: "text", rows: 3 }),
    order,
    slug,
    fallbackImage,
  ],
  preview: { select: { title: "name", subtitle: "metals", media: "photo" } },
});

const galleryPhoto = defineType({
  name: "galleryPhoto",
  title: "Gallery photo",
  type: "document",
  icon: ImagesIcon,
  fields: [
    defineField({ name: "photo", title: "Photo", type: "image", fields: [cloudinary], validation: (r) => r.required() }),
    defineField({ name: "caption", title: "Caption", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "tag",
      title: "Filter button it appears under",
      description: "For example Cookware, Idols, Pooja, Gifting. Use the same spelling to group photos together.",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "square",
      title: "This photo has text or a logo on it",
      description: "Keeps it square on the website so the text isn't cut off.",
      type: "boolean",
      initialValue: false,
    }),
    defineField({ name: "alt", type: "string", hidden: true }),
    order,
    fallbackImage,
  ],
  preview: { select: { title: "caption", subtitle: "tag", media: "photo" } },
});

const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  icon: HelpCircleIcon,
  fields: [
    defineField({ name: "question", title: "Question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", title: "Answer", type: "text", rows: 5, validation: (r) => r.required() }),
    defineField({
      name: "group",
      title: "Section",
      description: "For example Ordering & Wholesale. Use the same spelling to group questions together.",
      type: "string",
      validation: (r) => r.required(),
    }),
    order,
  ],
  preview: { select: { title: "question", subtitle: "group" } },
});

const review = defineType({
  name: "review",
  title: "Customer review",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({ name: "name", title: "Customer name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "text", title: "What they said", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({
      name: "rating",
      title: "Stars",
      type: "number",
      initialValue: 5,
      options: { list: [1, 2, 3, 4, 5], layout: "radio", direction: "horizontal" },
      validation: (r) => r.required().integer().min(1).max(5),
    }),
    defineField({ name: "product", title: "Product they bought", type: "reference", to: [{ type: "product" }], weak: true }),
  ],
  preview: { select: { title: "name", subtitle: "text" } },
});

export const schemaTypes = [product, category, galleryPhoto, faq, review];
