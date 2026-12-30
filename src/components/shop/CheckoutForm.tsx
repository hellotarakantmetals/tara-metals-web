"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cart, useCart } from "@/lib/cart";
import type { OrderCustomer } from "@/lib/orders";
import { qtyText, totalQty } from "@/lib/box";
import { pieces } from "@/lib/format";
import { WhatsAppIcon } from "../Icons";

const input =
  "block w-full rounded-xl border border-fg/20 bg-canvas px-4 py-3 text-base text-fg placeholder:text-fg/40 focus:border-accent focus:outline-none";
const label = "mb-1.5 block text-sm font-semibold text-fg";

export default function CheckoutForm({ initial }: { initial: OrderCustomer }) {
  const router = useRouter();
  const items = useCart();
  const [v, setV] = useState(initial);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof OrderCustomer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((all) => ({ ...all, [k]: e.target.value }));

  if (items.length === 0 && !busy) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h2 className="text-2xl">Your cart is empty</h2>
        <Link href="/products" className="btn-primary mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  async function place(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: items.map(({ slug, name, sku, size, qty, image }) => ({ slug, name, sku, size, qty, image })), details: v, note }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.status === 401) {
      router.push("/login?next=/checkout");
      return;
    }
    if (!res?.ok) {
      setBusy(false);
      return setError(data?.error || "Your order couldn't be placed. Please check your internet and try again.");
    }
    router.push(`/account/orders/${data.id}?placed=1`);
    cart.clear();
  }

  return (
    <form onSubmit={place} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="card space-y-5 p-6 sm:p-8">
        <h2 className="text-2xl">Delivery details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="businessName" className={label}>
              Business / shop name
            </label>
            <input id="businessName" value={v.businessName} onChange={set("businessName")} className={input} autoComplete="organization" maxLength={200} />
          </div>
          <div>
            <label htmlFor="name" className={label}>
              Your name *
            </label>
            <input id="name" value={v.name} onChange={set("name")} className={input} autoComplete="name" required maxLength={200} />
          </div>
          <div>
            <label htmlFor="phone" className={label}>
              Mobile number *
            </label>
            <input id="phone" type="tel" value={v.phone} onChange={set("phone")} className={input} autoComplete="tel" inputMode="tel" required maxLength={20} />
          </div>
          <div>
            <label htmlFor="email" className={label}>
              Email
            </label>
            <input id="email" type="email" value={v.email} onChange={set("email")} className={input} autoComplete="email" maxLength={200} />
          </div>
          <div>
            <label htmlFor="gst" className={label}>
              GST number
            </label>
            <input id="gst" value={v.gst} onChange={set("gst")} className={`${input} uppercase`} maxLength={15} placeholder="Optional" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="address" className={label}>
              Delivery address *
            </label>
            <textarea id="address" value={v.address} onChange={set("address")} rows={3} className={input} autoComplete="street-address" required maxLength={500} />
          </div>
          <div>
            <label htmlFor="city" className={label}>
              City *
            </label>
            <input id="city" value={v.city} onChange={set("city")} className={input} autoComplete="address-level2" required maxLength={200} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="state" className={label}>
                State
              </label>
              <input id="state" value={v.state} onChange={set("state")} className={input} autoComplete="address-level1" maxLength={200} />
            </div>
            <div>
              <label htmlFor="pincode" className={label}>
                Pincode *
              </label>
              <input id="pincode" value={v.pincode} onChange={set("pincode")} className={input} autoComplete="postal-code" inputMode="numeric" required maxLength={6} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="note" className={label}>
              Note for us
            </label>
            <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={input} maxLength={1000} placeholder="Optional: delivery date, packing, logo engraving…" />
          </div>
        </div>
      </div>

      <aside className="card p-6 lg:sticky lg:top-28">
        <h2 className="text-2xl">Your order</h2>
        <ul className="mt-4 divide-y divide-fg/[0.12] text-sm">
          {items.map((i) => (
            <li key={`${i.slug}|${i.size}`} className="flex justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block font-semibold text-fg">{i.name}</span>
                {i.size && <span className="text-fg/60">Size: {i.size}</span>}
              </span>
              <span className="shrink-0 text-fg/80">{pieces(i.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-3 py-2.5 font-semibold text-fg">
            <span>Total</span>
            <span className="text-right">{qtyText(totalQty(items))}</span>
          </li>
        </ul>
        <Link href="/cart" className="btn-link mt-2">
          Change the cart
        </Link>
        <p className="mt-4 rounded-xl bg-accent/10 p-3 text-sm text-fg/75">
          No online payment. Next you&apos;ll send this order to us on WhatsApp, and we confirm the price and delivery there.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-burgundy-500/30 bg-burgundy-700/10 p-3 text-sm text-burgundy-800">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-primary mt-5 w-full disabled:opacity-60">
          <WhatsAppIcon className="h-4 w-4" /> {busy ? "Placing your order…" : "Place order"}
        </button>
      </aside>
    </form>
  );
}
