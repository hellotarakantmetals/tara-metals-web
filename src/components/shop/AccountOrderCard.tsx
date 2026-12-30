import Link from "next/link";
import { PROGRESS, STATUS_INFO, formatDate, itemQty, orderWhatsappMessage, shopWhatsappLink, type Order } from "@/lib/orders";
import { ArrowRightIcon, TruckIcon, WhatsAppIcon } from "../Icons";

/** One order in the buyer's account: photos, a short progress bar, courier details and a link to the full order. */
export default function AccountOrderCard({ order }: { order: Order }) {
  const info = STATUS_INFO[order.status];
  const reached = PROGRESS.indexOf(order.status);
  const shown = order.items.slice(0, 4);
  const more = order.items.length - shown.length;
  const summary = order.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} × ${itemQty(i)}`).join(", ");

  return (
    <li className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-burgundy">
            {/* The link covers the whole card; the WhatsApp button sits above it. */}
            <Link href={`/account/orders/${order.id}`} className="after:absolute after:inset-0 after:rounded-[1.75rem] underline-offset-4 hover:underline">
              Order {order.number}
            </Link>
          </h3>
          <p className="text-sm text-burgundy/70">
            {formatDate(order.createdAt)} · {order.items.length} {order.items.length === 1 ? "product" : "products"}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${info.badge}`}>{info.label}</span>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="flex shrink-0 -space-x-3">
          {shown.map((i, n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={n} src={i.image} alt="" loading="lazy" className="h-14 w-14 rounded-xl border-2 border-bone bg-burgundy/[0.06] object-cover" />
          ))}
          {more > 0 && (
            <span className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-bone bg-burgundy/[0.06] text-sm font-semibold text-burgundy/70">
              +{more}
            </span>
          )}
        </div>
        <p className="line-clamp-2 min-w-0 text-sm text-burgundy/80">{summary}</p>
      </div>

      {order.status !== "cancelled" && (
        <div className="mt-5">
          <div className="flex gap-1.5" aria-hidden>
            {PROGRESS.map((step, n) => (
              <span key={step} className={`h-1.5 flex-1 rounded-full ${n <= reached ? "bg-burgundy" : "bg-burgundy/15"}`} />
            ))}
          </div>
          <p className="mt-2 text-sm text-burgundy/80">
            <span className="sr-only">
              Step {reached + 1} of {PROGRESS.length}:{" "}
            </span>
            {info.customer}
          </p>
        </div>
      )}

      {(order.courier || order.trackingNo) && (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-burgundy/[0.05] px-4 py-3 text-sm">
          <TruckIcon className="h-4 w-4 text-burgundy" />
          {order.courier && <b>{order.courier}</b>}
          {order.trackingNo && (
            <span>
              Tracking no. <b>{order.trackingNo}</b>
            </span>
          )}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {order.status === "placed" ? (
          <a
            href={shopWhatsappLink(orderWhatsappMessage(order))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary relative z-10 min-h-[40px] !px-4 !py-2 !text-[12px]"
          >
            <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
          </a>
        ) : (
          <span />
        )}
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy">
          View details <ArrowRightIcon className="h-4 w-4" />
        </span>
      </div>
    </li>
  );
}
