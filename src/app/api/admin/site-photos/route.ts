import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { refreshWebsite, writeClient } from "@/lib/admin/sanity";

const SLOT = /^[a-z0-9-]{1,80}$/;
const ASSET_ID = /^image-[A-Za-z0-9]+-\d+x\d+-[a-z0-9]+$/;

/** Put a photo in one spot on the website. */
export async function PUT(req: NextRequest) {
  const denied = await deny();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { slot?: unknown; assetId?: unknown } | null;
  if (typeof body?.slot !== "string" || !SLOT.test(body.slot)) return fail("Unknown photo spot.");
  if (typeof body.assetId !== "string" || !ASSET_ID.test(body.assetId)) return fail("Please add the photo again.");
  try {
    await writeClient().createOrReplace({
      _id: `site-${body.slot}`,
      _type: "sitePhoto",
      slot: body.slot,
      photo: { _type: "image", asset: { _type: "reference", _ref: body.assetId } },
    });
    refreshWebsite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}

/** Take the photo out of a spot; the website shows the placeholder again. */
export async function DELETE(req: NextRequest) {
  const denied = await deny();
  if (denied) return denied;
  const slot = req.nextUrl.searchParams.get("slot") ?? "";
  if (!SLOT.test(slot)) return fail("Unknown photo spot.");
  try {
    await writeClient().delete(`site-${slot}`);
    refreshWebsite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}

/** Change one heading. Empty puts the built-in wording back. */
export async function PATCH(req: NextRequest) {
  const denied = await deny();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { key?: unknown; value?: unknown } | null;
  if (typeof body?.key !== "string" || !SLOT.test(body.key)) return fail("Unknown heading.");
  const value = typeof body.value === "string" ? body.value.trim().slice(0, 200) : "";
  try {
    const client = writeClient();
    if (value) await client.createOrReplace({ _id: `text-${body.key}`, _type: "siteText", key: body.key, value });
    else await client.delete(`text-${body.key}`);
    refreshWebsite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
