import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { writeClient } from "@/lib/admin/sanity";

// Hosting platforms reject uploads over about 4.5 MB; the admin page shrinks photos before sending.
const MAX_BYTES = 4_000_000;

export async function POST(req: NextRequest) {
  const denied = await deny();
  if (denied) return denied;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("No photo was received.");
  if (!file.type.startsWith("image/")) return fail("That file is not a photo.");
  if (file.size > MAX_BYTES) return fail("That photo is too big. Please choose a smaller one.");

  try {
    const asset = await writeClient().assets.upload("image", Buffer.from(await file.arrayBuffer()), {
      filename: file.name || "photo.jpg",
      contentType: file.type,
    });
    return NextResponse.json({ assetId: asset._id, url: asset.url });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
