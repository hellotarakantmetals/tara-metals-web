"use client";

import Link from "next/link";
import { boxes, boxesOf, totalText, type BoxInfo } from "@/lib/box";
import { cart, useCart, useCartReady, useLiveBoxes } from "@/lib/cart";
import { pieces } from "@/lib/format";
import { toast } from "@/lib/toast";
import { CartIcon, ChevronDownIcon, TrashIcon } from "../Icons";
import QtyStepper from "./QtyStepper";

/** `live` is the box size and minimum of every product as set in the admin now, so an older cart is brought up to date. */
export default function CartView({ live }: { live: Record<string, BoxInfo> }) {
  const items = useCart();
  const ready = useCartReady();
  useLiveBoxes(live);

  if (!ready) return <p className="card mx-auto max-w-xl p-10 text-center text-burgundy/70">Opening your cart…</p>;

  if (items.length === 0) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <CartIcon className="mx-auto h-10 w-10 text-burgundy" />
        <h2 className="mt-4 text-2xl">Your cart is empty</h2>
        <p className="mt-2 text-burgundy/70">Add products in the sizes and quantities you need, then send the order to us on WhatsApp.</p>
        <Link href="/products" className="btn-primary mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-burgundy/15 rounded-2xl border border-burgundy/15 bg-bone">
        {items.map((i) => (
          <li key={`${i.slug}|${i.size}`} className="flex gap-4 p-4 sm:p-5">
            <Link href={`/products/${i.slug}`} className="h-20 w-20 shrink-0 overflow-hidden bg-burgundy/[0.06] sm:h-24 sm:w-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.image} alt="" className="h-full w-full object-cover" loading="lazy" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/products/${i.slug}`} className="font-display text-xl font-semibold leading-snug text-burgundy underline decoration-1 underline-offset-[6px] hover:decoration-2">
                    {i.name}
                  </Link>
                  {i.sku && <p className="mt-1.5 text-xs uppercase tracking-wider text-burgundy/70">{i.sku}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    cart.remove(i);
                    toast.success(`Removed from cart: ${i.name}${i.size ? ` (${i.size})` : ""}`);
                  }}
                  aria-label={`Remove ${i.name}`}
                  className="rounded-full p-2 text-burgundy/70 transition hover:bg-burgundy/[0.06] hover:text-red-700"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                {i.sizes.length > 1 ? (
                  <label className="relative text-base text-bone sm:text-sm">
                    {/* Both lie on top of the dropdown and let clicks through, so all of it opens the list. */}
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">Size</span>
                    <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2" />
                    <select
                      value={i.size}
                      onChange={(e) => {
                        cart.setSize(i, e.target.value);
                        toast.success(`Size changed to ${e.target.value} for ${i.name}`, `cart:${i.slug}`);
                      }}
                      className="h-10 cursor-pointer appearance-none rounded-md bg-burgundy pl-12 pr-9 sm:pl-11"
                    >
                      {i.sizes.map((s) => (
                        <option key={s} value={s} className="bg-bone text-burgundy">
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : i.size ? (
                  <p className="text-sm text-burgundy/70">Size {i.size}</p>
                ) : null}
                <QtyStepper
                  dark
                  prefix="Qty"
                  value={i.boxes}
                  min={i.minBoxes}
                  onChange={(n) => {
                    cart.setBoxes(i, n);
                    toast.success(`Cart updated: ${i.name}, ${boxesOf(n, i.piecesPerBox)}`, `cart:${i.slug}`);
                  }}
                  label={i.name}
                />
              </div>
              <p className="mt-3 text-[13px] text-burgundy/70">
                {boxes(i.boxes)} = {pieces(i.boxes * i.piecesPerBox)}
                {i.minBoxes > 1 && ` · Minimum order: ${boxes(i.minBoxes)}`}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <aside className="card p-6 lg:sticky lg:top-28 bg-burgundy text-bone">
        <h2 className="text-2xl text-center">Order Summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-bone">Products</dt>
            <dd className="font-bold">{items.length}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-bone">Total</dt>
            <dd className="text-right font-bold">{totalText(items)}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-xl bg-marigold/50 p-3 text-sm text-bone/90">
          Cash, Card, NEFT, RTGS, & UPI payment is accepted. After you place the order, we will send you a WhatsApp message to confirm your order and delivery details.
        </p>
        <Link href="/checkout" className="btn-marigold text-sm font-semibold mt-5 w-full">
         Checkout
        </Link>
        <Link href="/products" className="btn-link text-bone/80 underline underline-offset-4 font-bold mt-4 w-full justify-center">
          Continue Shopping
        </Link>
      </aside>
    </div>
  );
}
