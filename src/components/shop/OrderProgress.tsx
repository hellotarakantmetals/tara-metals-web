import { PROGRESS, STATUS_INFO, formatDate, type Order } from "@/lib/orders";
import { CheckIcon } from "../Icons";

/** Waiting for confirmation → Confirmed → Packed → Dispatched → Delivered, with the date each step happened. */
export default function OrderProgress({ order }: { order: Order }) {
  if (order.status === "cancelled") {
    return <p className="rounded-xl bg-fg/[0.06] p-4 text-fg/75">{STATUS_INFO.cancelled.customer}</p>;
  }
  const reached = PROGRESS.indexOf(order.status);
  const when = (s: string) => [...order.history].reverse().find((h) => h.status === s)?.at;
  return (
    <ol className="space-y-0">
      {PROGRESS.map((step, i) => {
        const done = i <= reached;
        const at = when(step);
        return (
          <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
            {i < PROGRESS.length - 1 && <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${i < reached ? "bg-accent" : "bg-fg/15"}`} />}
            <span
              className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                done ? "border-accent bg-accent text-white" : "border-fg/20 bg-canvas text-fg/30"
              }`}
            >
              {done ? <CheckIcon className="h-4 w-4" /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <div className="pt-1">
              <p className={`font-semibold ${done ? "text-fg" : "text-fg/45"}`}>{STATUS_INFO[step].label}</p>
              {done && at && <p className="text-sm text-fg/55">{formatDate(at)}</p>}
              {i === reached && <p className="mt-1 text-sm text-fg/75">{STATUS_INFO[step].customer}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
