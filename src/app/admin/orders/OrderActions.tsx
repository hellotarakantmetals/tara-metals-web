"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { STATUS_INFO, ORDER_STATUSES, type OrderStatus } from "@/lib/orders";
import { api } from "../client";
import { ui } from "../ui";

/** The one next step for each status, as a big button. */
const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  placed: { to: "confirmed", label: "Confirm order" },
  confirmed: { to: "packed", label: "Mark as packed" },
  packed: { to: "dispatched", label: "Mark as dispatched" },
  dispatched: { to: "delivered", label: "Mark as delivered" },
};

export default function OrderActions({ id, status, courier: c0, trackingNo: t0 }: { id: string; status: OrderStatus; courier: string; trackingNo: string }) {
  const router = useRouter();
  const [courier, setCourier] = useState(c0);
  const [trackingNo, setTrackingNo] = useState(t0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const next = NEXT[status];
  // Courier details are typed while the order is packed or on its way; once it is finished they are only shown.
  const showCourier = status === "packed" || status === "dispatched";
  const finished = status === "delivered" || status === "cancelled";

  async function save(change: { status?: OrderStatus }, done: string) {
    setBusy(true);
    setError("");
    setSaved("");
    const res = await api("PUT", `/api/admin/orders/${id}`, { ...change, ...(showCourier ? { courier, trackingNo } : {}) });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setSaved(done);
    router.refresh();
  }

  return (
    <section className={`${ui.card} space-y-4`}>
      <h2 className="text-lg font-semibold text-fg">Update this order</h2>
      {finished ? (
        <div className="space-y-1 text-sm">
          <p className={status === "delivered" ? ui.success : "text-fg/75"}>
            {status === "delivered" ? "This order is delivered. Nothing more to do." : "This order is cancelled."}
          </p>
          {(c0 || t0) && (
            <p className="text-fg/75">
              {c0 && (
                <>
                  Courier: <b>{c0}</b>
                </>
              )}
              {c0 && t0 && " · "}
              {t0 && (
                <>
                  Tracking / LR: <b>{t0}</b>
                </>
              )}
            </p>
          )}
        </div>
      ) : (
        <p className="text-sm text-fg/65">The buyer sees every change in their account on the website.</p>
      )}

      {showCourier && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="courier" className={ui.label}>
              Courier / transport
            </label>
            <input id="courier" value={courier} onChange={(e) => setCourier(e.target.value)} className={ui.input} placeholder="For example DTDC, VRL" maxLength={80} />
          </div>
          <div>
            <label htmlFor="tracking" className={ui.label}>
              Tracking / LR number
            </label>
            <input id="tracking" value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} className={ui.input} maxLength={80} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {next && (
          <button type="button" disabled={busy} onClick={() => save({ status: next.to }, `Saved: ${STATUS_INFO[next.to].label}`)} className={ui.btn}>
            {busy ? "Saving…" : next.label}
          </button>
        )}
        {showCourier && (
          <button type="button" disabled={busy} onClick={() => save({}, "Courier details saved")} className={ui.btn2}>
            Save courier details
          </button>
        )}
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-fg/70">{finished ? "Made a mistake? Change the step" : "Change to another step or cancel"}</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {ORDER_STATUSES.filter((s) => s !== status).map((s) => (
            <button
              key={s}
              type="button"
              disabled={busy}
              onClick={() => {
                if (s === "cancelled" && !window.confirm("Cancel this order? The buyer will see it as cancelled.")) return;
                save({ status: s }, `Saved: ${STATUS_INFO[s].label}`);
              }}
              className={s === "cancelled" ? ui.btnDanger : ui.btn2}
            >
              {s === "cancelled" ? "Cancel order" : STATUS_INFO[s].label}
            </button>
          ))}
        </div>
      </details>

      {saved && <p className={ui.success}>{saved}. The buyer can see it now.</p>}
      {error && (
        <p className={ui.error} role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
