import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { idMatchesKind, isKind, kinds, parseBody } from "@/lib/admin/kinds";
import { newId, refreshWebsite, slugify, writeClient } from "@/lib/admin/sanity";

type Params = { params: Promise<{ kind: string; id: string }> };

/** Change an existing item. Only the fields that are sent are changed. */
export async function PUT(req: NextRequest, props: Params) {
  const denied = await deny();
  if (denied) return denied;
  const params = await props.params;
  if (!isKind(params.kind) || !idMatchesKind(params.kind, params.id)) return fail("Not found.", 404);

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

/** Duplicate a product. The copy is hidden from the website until it is edited and shown. */
export async function POST(_req: NextRequest, props: Params) {
  const denied = await deny();
  if (denied) return denied;
  const params = await props.params;
  if (params.kind !== "products" || !idMatchesKind("products", params.id)) return fail("Not found.", 404);

  const client = writeClient();
  try {
    const original = await client.getDocument<Record<string, unknown> & { name?: string }>(params.id);
    if (!original) return fail("That product no longer exists. Please reload the page.", 404);
    const fields = Object.fromEntries(Object.entries(original).filter(([k]) => !["_id", "_rev", "_createdAt", "_updatedAt"].includes(k)));
    const id = newId(kinds.products.prefix);
    const name = `${original.name ?? "Product"} (copy)`;
    await client.create({
      ...fields,
      _id: id,
      _type: kinds.products.type,
      name,
      visible: false,
      slug: { _type: "slug", current: `${slugify(name) || "product"}-${id.slice(-5)}` },
    });
    refreshWebsite();
    return NextResponse.json({ id });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}

/** Remove an item. */
export async function DELETE(_req: NextRequest, props: Params) {
  const denied = await deny();
  if (denied) return denied;
  const params = await props.params;
  if (!isKind(params.kind) || !idMatchesKind(params.kind, params.id)) return fail("Not found.", 404);
  if (!kinds[params.kind].deletable) return fail("This can't be removed. Use “Hide” instead.", 405);

  try {
    if (params.kind === "categories") {
      const used = await writeClient().fetch<number>(`count(*[_type == "product" && category._ref == $id])`, { id: params.id });
      if (used > 0) return fail(`${used} ${used === 1 ? "product is" : "products are"} still in this category. Move them to another category first, then delete it.`, 409);
    }
    await writeClient().delete(params.id);
    refreshWebsite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
