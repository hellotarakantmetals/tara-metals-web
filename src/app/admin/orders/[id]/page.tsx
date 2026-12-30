import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/data";
import { STATUS_INFO, customerWhatsappLink, formatDate } from "@/lib/orders";
import { getOrder } from "@/lib/orders-db";
import { qtyText, totalQty } from "@/lib/box";
import { pieces } from "@/lib/format";
import { ExternalIcon } from "../../AdminIcons";
import { ui } from "../../ui";
import OrderActions from "../OrderActions";

export const dynamic = "force-dynamic";

export default async function AdminOrderPage(props: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const params = await props.params;
  const order = await getOrder(params.id).catch(() => null);
  if (!order) notFound();
  const c = order.customer;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/orders" className="text-[15px] font-semibold text-burgundy">
          ← All orders
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-[1.9rem] leading-tight sm:text-4xl">Order {order.number}</h1>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_INFO[order.status].badge}`}>{STATUS_INFO[order.status].label}</span>
        </div>
        <p className="mt-1 text-sm text-fg/60">Placed {formatDate(order.createdAt)}</p>
      </div>

      <OrderActions id={order.id} status={order.status} courier={order.courier} trackingNo={order.trackingNo} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className={ui.card}>
          <h2 className="mb-3 text-lg font-semibold text-fg">Products ({order.items.length})</h2>
          <ul className="divide-y divide-fg/10">
            {order.items.map((i, n) => (
              <li key={n} className="flex items-center gap-3 py-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-canvas-alt object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-fg">{i.name}</p>
                  <p className="text-sm text-fg/60">{[i.size && `Size: ${i.size}`, i.sku].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="shrink-0 font-semibold">{pieces(i.qty)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-3 pt-3 font-semibold text-fg">
              <span>Total</span>
              <span className="text-right">{qtyText(totalQty(order.items))}</span>
            </li>
          </ul>
        </section>

        <section className={`${ui.card} space-y-3 text-[15px]`}>
          <h2 className="text-lg font-semibold text-fg">Buyer</h2>
          <p>
            {c.businessName && (
              <>
                <b>{c.businessName}</b>
                <br />
              </>
            )}
            {c.name} · {c.phone}
            {c.email && (
              <>
                <br />
                {c.email}
              </>
            )}
            {c.gst && (
              <>
                <br />
                GST: {c.gst}
              </>
            )}
          </p>
          <p className="text-fg/80">{[c.address, c.city, c.state, c.pincode].filter(Boolean).join(", ")}</p>
          {order.note && <p className="rounded-lg bg-amber-50 p-3 text-amber-950">Note: {order.note}</p>}
          <a href={customerWhatsappLink(order)} target="_blank" rel="noreferrer" className={`${ui.btn2} w-full`}>
            Message the buyer on WhatsApp <ExternalIcon className="h-4 w-4" />
          </a>
        </section>
      </div>

      <section className={ui.card}>
        <h2 className="mb-3 text-lg font-semibold text-fg">History</h2>
        <ol className="space-y-1.5 text-sm">
          {order.history.map((h, n) => (
            <li key={n}>
              <b>{STATUS_INFO[h.status]?.label ?? h.status}</b> · {formatDate(h.at)}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
