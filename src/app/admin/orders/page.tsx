import Link from "next/link";
import { requireAdmin } from "@/lib/admin/data";
import { firebaseAdminConfigured } from "@/lib/firebase/admin";
import { ORDER_STATUSES, STATUS_INFO, formatDate, type Order, type OrderStatus } from "@/lib/orders";
import { listOrders } from "@/lib/orders-db";
import { DownloadIcon } from "../AdminIcons";
import PageHeader from "../PageHeader";
import { ui } from "../ui";
import DeleteOrder from "./DeleteOrder";

export const dynamic = "force-dynamic";

export default async function OrdersPage(props: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const searchParams = await props.searchParams;
  const exportButton = (
    <a href="/api/admin/orders/export" download data-toast="Downloading your orders as CSV…" className={ui.btn2}>
      <DownloadIcon className="h-4 w-4" /> Export to CSV
    </a>
  );
  const header = (
    <PageHeader
      title="Orders"
      description="Orders placed on the website. Confirm them after talking to the buyer on WhatsApp, then update each step."
      action={firebaseAdminConfigured() ? exportButton : undefined}
    />
  );

  if (!firebaseAdminConfigured()) {
    return (
      <div>
        {header}
        <p className={ui.error}>Orders aren&apos;t switched on yet. Ask your developer to add the Firebase keys.</p>
      </div>
    );
  }

  let orders: Order[];
  try {
    orders = await listOrders();
  } catch (error) {
    console.error("[admin] could not load orders:", error);
    return (
      <div>
        {header}
        <p className={ui.error}>The orders could not be loaded. Please reload the page.</p>
      </div>
    );
  }

  const filter = (ORDER_STATUSES as readonly string[]).includes(searchParams.status ?? "") ? (searchParams.status as OrderStatus) : null;
  const shown = filter ? orders.filter((o) => o.status === filter) : orders;
  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;

  return (
    <div>
      {header}
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Filter orders">
        <Link href="/admin/orders" className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${!filter ? "bg-burgundy text-bone" : "bg-bone text-burgundy/80 ring-1 ring-burgundy/20"}`}>
          All ({orders.length})
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${filter === s ? "bg-burgundy text-bone" : "bg-bone text-burgundy/80 ring-1 ring-burgundy/20"}`}
          >
            {STATUS_INFO[s].label} ({count(s)})
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className={ui.card}>{filter ? "No orders here." : "No orders yet. They appear here as soon as a buyer places one."}</p>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-burgundy/15 bg-bone">
          {shown.map((o) => (
            <li key={o.id} className="flex items-center gap-2 border-b border-burgundy/15 pr-3 last:border-b-0 hover:bg-burgundy/[0.03]">
              <Link href={`/admin/orders/${o.id}`} className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-base font-semibold text-burgundy">
                    {o.number} · {o.customer.businessName || o.customer.name}
                  </p>
                  <p className="text-sm text-burgundy/70">
                    {formatDate(o.createdAt)} · {o.customer.city} · {o.items.length} {o.items.length === 1 ? "product" : "products"}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_INFO[o.status].badge}`}>{STATUS_INFO[o.status].label}</span>
              </Link>
              <DeleteOrder id={o.id} number={o.number} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
