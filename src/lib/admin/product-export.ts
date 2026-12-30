import "server-only";
import { formatDate } from "@/lib/orders";
import { site } from "@/lib/site";
import { listAllProducts, productPath } from "./data";
import { toXlsx, type Cell, type Column } from "./xlsx";

const yesNo = (v: boolean) => (v ? "Yes" : "No");

/**
 * Every product, hidden ones too, as an Excel file. The first eleven columns have the headings "Upload Excel" reads
 * (src/lib/sheet-import.ts), so the file can be changed and uploaded again; the rest are for information.
 */
export async function productsWorkbook(): Promise<Buffer> {
  const products = await listAllProducts();
  const photoColumns = Math.max(1, ...products.map((p) => p.photos?.length ?? 0));

  const columns: Column[] = [
    { heading: "Sr. No.", width: 7 },
    { heading: "Title or Name", width: 38 },
    { heading: "Description or Specification", width: 55 },
    { heading: "Category", width: 24 },
    { heading: "Metal", width: 16 },
    { heading: "Sizes", width: 24 },
    { heading: "Unit", width: 8 },
    { heading: "Pieces per box", width: 14 },
    { heading: "MOQ (pieces)", width: 13 },
    { heading: "Color", width: 14 },
    { heading: "Product code", width: 15 },
    { heading: "Finish", width: 20 },
    { heading: "Good for", width: 32 },
    { heading: "Show on website", width: 16 },
    { heading: "In stock", width: 9 },
    { heading: "Featured", width: 9 },
    { heading: "Page on website", width: 50 },
    ...Array.from({ length: photoColumns }, (_, i) => ({ heading: i === 0 ? "Main photo link" : `Photo ${i + 1} link`, width: 50 })),
    { heading: "Added on", width: 22 },
    { heading: "Last changed", width: 22 },
  ];

  const rows = products.map((p, i): Cell[] => [
    i + 1,
    p.name ?? "",
    p.description ?? "",
    p.category ?? "",
    p.metal ?? "",
    p.sizes ?? "",
    p.unit ?? "",
    p.piecesPerBox || "", // empty: the website uses 1 for bottles, 2 for everything else
    p.moq || "",
    p.color ?? "",
    p.sku ?? "",
    p.finish ?? "",
    (p.uses ?? []).join(", "),
    yesNo(p.visible !== false),
    yesNo(p.inStock !== false),
    yesNo(p.featured === true),
    p.visible === false ? "" : { link: `${site.url}${productPath(p)}` }, // a hidden product has no page
    ...Array.from({ length: photoColumns }, (_, n): Cell => (p.photos?.[n] ? { link: p.photos[n] } : "")),
    formatDate(p._createdAt),
    formatDate(p._updatedAt),
  ]);
  return toXlsx("Products", columns, rows);
}
