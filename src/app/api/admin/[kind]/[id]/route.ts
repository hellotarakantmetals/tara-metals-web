import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { idMatchesKind, isKind, kinds, parseBody } from "@/lib/admin/kinds";
import { refreshWebsite, writeClient } from "@/lib/admin/sanity";

type Params = { params: { kind: string; id: string } };

/** Change an existing item. Only the fields that are sent are changed. */
export async function PUT(req: NextRequest, { params }: Params) {
  const denied = deny();
  if (denied) return denied;
  if (!isKind(params.kind) || params.kind === "categories" || !idMatchesKind(params.kind, params.id)) return fail("Not found.", 404);

  const parsed = parseBody(params.kind, await req.json().catch(() => null), false);
  if (!parsed.ok) return fail(parsed.error);

  const client = writeClient();
  try {
    if (!(await client.getDocument(params.id))) return fail("That item no longer exists. Please reload the page.", 404);
    const category = parsed.fields.category as { _ref: string } | undefined;
    if (category && !(await client.fetch<boolean>(`defined(*[_id == $id && _type == "category"][0]._id)`, { id: category._ref }))) {
      return fail("Please choose a category.");
    }
    await client.patch(params.id).set(parsed.fields).commit();
    refreshWebsite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}

/** Remove an item. Products can't be removed here; they are hidden instead. */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const denied = deny();
  if (denied) return denied;
  if (!isKind(params.kind) || !idMatchesKind(params.kind, params.id)) return fail("Not found.", 404);
  if (!kinds[params.kind].deletable) return fail("This can't be removed. Use “Hide” instead.", 405);

  try {
    await writeClient().delete(params.id);
    refreshWebsite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
