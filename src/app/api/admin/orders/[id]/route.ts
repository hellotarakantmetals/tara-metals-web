import { NextRequest, NextResponse } from "next/server";
import { deny, fail } from "@/lib/admin/api";
import { deleteOrder, updateOrder } from "@/lib/orders-db";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/orders";

/** The shop moves an order along (Confirm, Packed, Dispatched, Delivered, Cancel) and adds courier details. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await deny();
  if (denied) return denied;
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const status = typeof body.status === "string" && (ORDER_STATUSES as readonly string[]).includes(body.status) ? (body.status as OrderStatus) : undefined;
  const text = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : undefined);
  try {
    const done = await updateOrder((await params).id, { status, courier: text("courier"), trackingNo: text("trackingNo"), note: text("note") });
    if (!done) return fail("That order no longer exists. Please reload the page.", 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[orders] update failed:", error);
    return fail("Something went wrong while saving. Please try again.", 502);
  }
}

/** The shop deletes an order record. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await deny();
  if (denied) return denied;
  try {
    if (!(await deleteOrder((await params).id))) return fail("That order no longer exists. Please reload the page.", 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[orders] delete failed:", error);
    return fail("Something went wrong while deleting. Please try again.", 502);
  }
}
