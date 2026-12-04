import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

/**
 * Webhook endpoint for Shopify product/collection updates.
 * Configure Shopify Webhook → URL: https://<your-domain>/api/revalidate?secret=<SHOPIFY_REVALIDATE_SECRET>
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SHOPIFY_REVALIDATE_SECRET?.trim();
  const provided = req.nextUrl.searchParams.get("secret")?.trim() || req.headers.get("x-revalidate-secret")?.trim();

  if (secret && secret !== "your-revalidation-secret" && provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("shopify-catalog");
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
