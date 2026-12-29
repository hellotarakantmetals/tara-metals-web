import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { isKind, kinds, parseBody } from "@/lib/admin/kinds";
import { newId, refreshWebsite, slugify, writeClient } from "@/lib/admin/sanity";

/** Add something new: a product, gallery photo, FAQ, review or category. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const denied = await deny();
  if (denied) return denied;
  const { kind } = await params;
  if (!isKind(kind)) return fail("Not found.", 404);

  const parsed = parseBody(kind, await req.json().catch(() => null), true);
  if (!parsed.ok) return fail(parsed.error);

  const client = writeClient();
  try {
    let _id = newId(kinds[kind].prefix);
    const doc: Record<string, unknown> = { _type: kinds[kind].type, ...parsed.fields };

    if (kind === "products") {
      const categoryId = (parsed.fields.category as { _ref: string })._ref;
      if (!(await client.fetch<boolean>(`defined(*[_id == $id && _type == "category"][0]._id)`, { id: categoryId }))) {
        return fail("Please choose a category.");
      }
      Object.assign(doc, {
        visible: parsed.fields.visible ?? true,
        inStock: parsed.fields.inStock ?? true,
        featured: parsed.fields.featured ?? false,
        photos: parsed.fields.photos ?? [],
        // Stored once, so the product's web address stays the same even if it is renamed later.
        slug: { _type: "slug", current: `${slugify(String(parsed.fields.name)) || "product"}-${_id.slice(-5)}` },
      });
    }

    if (kind === "categories") {
      const slug = slugify(String(parsed.fields.name));
      if (!slug) return fail("Please type a category name.");
      _id = `category-${slug}`;
      Object.assign(doc, { slug: { _type: "slug", current: slug }, order: 100 });
      const existing = await client.getDocument<{ name: string }>(_id);
      if (existing) return NextResponse.json({ id: _id, name: existing.name });
      await client.createIfNotExists({ ...doc, _id } as { _id: string; _type: string });
      refreshWebsite();
      return NextResponse.json({ id: _id, name: parsed.fields.name });
    }

    await client.create({ ...doc, _id } as { _id: string; _type: string });
    refreshWebsite();
    return NextResponse.json({ id: _id });
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
