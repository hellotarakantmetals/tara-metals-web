import crypto from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const digest = (value: string) => crypto.createHash("sha256").update(value).digest();

/**
 * Webhook endpoint for Shopify product/collection updates.
 * Configure Shopify Webhook → URL: https://<your-domain>/api/revalidate?secret=<SHOPIFY_REVALIDATE_SECRET>
 * Switched off until SHOPIFY_REVALIDATE_SECRET is set, so strangers can't keep emptying the website's cache.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SHOPIFY_REVALIDATE_SECRET?.trim();
  const provided = req.nextUrl.searchParams.get("secret")?.trim() || req.headers.get("x-revalidate-secret")?.trim();

  const configured = secret && secret !== "your-revalidation-secret";
  if (!configured || !provided || !crypto.timingSafeEqual(digest(provided), digest(secret))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("shopify-catalog", { expire: 0 });
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
