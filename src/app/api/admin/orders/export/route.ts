import { deny, fail } from "@/lib/admin/api";
import { STATUS_INFO, formatDate, type OrderItem } from "@/lib/orders";
import { listOrders } from "@/lib/orders-db";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  const s = String(v ?? "");
  // Quote every cell; a leading = + - @ is prefixed so Excel doesn't run it as a formula.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

/** All orders as a CSV file (opens in Excel / Google Sheets): one row per product in each order. */
export async function GET() {
  const denied = await deny();
  if (denied) return denied;
  try {
    const orders = await listOrders(10000);
    const head = [
      "Order no", "Placed on", "Status", "Last updated", "Business name", "Contact name", "Phone", "Email", "GST",
      "Address", "City", "State", "Pincode", "Product", "SKU", "Size", "Boxes", "Pieces per box", "Total pieces", "Products in order", "Buyer note", "Courier", "Tracking no",
    ];
    const rows = orders.flatMap((o) => {
      const c = o.customer;
      const base = (i: OrderItem | null) => [
        o.number, formatDate(o.createdAt), STATUS_INFO[o.status].label, formatDate(o.updatedAt), c.businessName, c.name, c.phone, c.email, c.gst,
        c.address, c.city, c.state, c.pincode, i?.name ?? "", i?.sku ?? "", i?.size ?? "", i?.piecesPerBox ? i.qty / i.piecesPerBox : "", i?.piecesPerBox ?? "", i?.qty ?? "", o.items.length, o.note, o.courier, o.trackingNo,
      ];
      return o.items.length ? o.items.map(base) : [base(null)];
    });
    const csv = "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    const date = new Date().toISOString().slice(0, 10);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tarakant-orders-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[orders] export failed:", error);
    return fail("The orders could not be exported. Please try again.", 502);
  }
}
