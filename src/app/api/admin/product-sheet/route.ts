import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { isImported } from "@/lib/admin/data";
import { productsWorkbook } from "@/lib/admin/product-export";
import { refreshWebsite } from "@/lib/admin/sanity";
import { applyUpload, planUpload } from "@/lib/admin/sheet";
import { cleanSentProducts } from "@/lib/sheet-import";

// A big sheet can take a while to save.
export const maxDuration = 60;

/** All products as an Excel file, with links to their photos. */
export async function GET() {
  const denied = await deny();
  if (denied) return denied;
  try {
    const file = await productsWorkbook();
    const date = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // 2026-12-30
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="tarakant-products-${date}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin] product download failed:", error);
    return fail("The products could not be downloaded. Please try again.", 502);
  }
}

/**
 * Products from an uploaded Excel/CSV sheet (read in the browser). With `apply: false` it only says what would change;
 * with `apply: true` it adds and updates the products.
 */
export async function POST(req: NextRequest) {
  const denied = await deny();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as { products?: unknown; apply?: unknown } | null;
  const products = cleanSentProducts(body?.products);
  if (!products) return fail("The sheet couldn't be read. Please choose the file again.");
  if (products.length === 0) return fail("No products were found in the sheet.");

  try {
    if (!(await isImported())) return fail("Please copy your current products first (Products page, “Copy my products”).");
    if (body?.apply !== true) return NextResponse.json(await planUpload(products));
    const result = await applyUpload(products);
    if (result.added || result.updated) refreshWebsite();
    return NextResponse.json(result);
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
