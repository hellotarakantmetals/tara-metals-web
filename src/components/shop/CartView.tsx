"use client";

import Link from "next/link";
import { cart, useCart } from "@/lib/cart";
import { BOX_NOTE, minPieces, missingPieces, qtyText, totalQty } from "@/lib/box";
import { pieces } from "@/lib/format";
import { CartIcon, TrashIcon } from "../Icons";
import QtyStepper from "./QtyStepper";

export default function CartView() {
  const items = useCart();
  const totalPieces = totalQty(items);

  if (items.length === 0) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <CartIcon className="mx-auto h-10 w-10 text-accent" />
        <h2 className="mt-4 text-2xl">Your cart is empty</h2>
        <p className="mt-2 text-fg/65">Add products in the sizes and quantities you need, then send the order to us on WhatsApp.</p>
        <Link href="/products" className="btn-primary mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-fg/[0.12] rounded-2xl border border-fg/[0.14] bg-surface/60">
        {items.map((i) => (
          <li key={`${i.slug}|${i.size}`} className="flex gap-4 p-4 sm:p-5">
            <Link href={`/products/${i.slug}`} className="h-20 w-20 shrink-0 overflow-hidden bg-canvas-alt sm:h-24 sm:w-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.image} alt="" className="h-full w-full object-cover" loading="lazy" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/products/${i.slug}`} className="font-display text-lg leading-snug text-fg hover:text-accent">
                    {i.name}
                  </Link>
                  {i.sku && <p className="text-xs uppercase tracking-wider text-fg/50">{i.sku}</p>}
                </div>
                <button type="button" onClick={() => cart.remove(i)} aria-label={`Remove ${i.name}`} className="rounded-full p-2 text-fg/55 transition hover:bg-fg/[0.06] hover:text-burgundy-700">
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
                {i.sizes.length > 1 ? (
                  <label className="flex items-center gap-2 text-sm">
                    <span className="text-fg/55">Size:</span>
                    <select
                      value={i.size}
                      onChange={(e) => cart.setSize(i, e.target.value)}
                      className="min-h-[36px] cursor-pointer rounded-md border border-fg/15 bg-canvas-alt px-2.5 py-1 text-base text-fg focus:border-accent focus:outline-none sm:text-sm"
                    >
                      {i.sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : i.size ? (
                  <p className="text-sm text-fg/70">Size: {i.size}</p>
                ) : null}
                <QtyStepper value={i.qty} min={minPieces(i.moq)} onChange={(n) => cart.setQty(i, n)} label={i.name} />
              </div>
              {minPieces(i.moq) > 1 && <p className="mt-2 text-xs text-fg/65">Minimum order: {pieces(i.moq)}</p>}
            </div>
          </li>
        ))}
      </ul>

      <aside className="card p-6 lg:sticky lg:top-28">
        <h2 className="text-2xl">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-fg/60">Products</dt>
            <dd className="font-semibold">{items.length}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-fg/60">Total</dt>
            <dd className="text-right font-semibold">{qtyText(totalPieces)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-fg/75">
          <b>Note:</b> {BOX_NOTE}
          {missingPieces(totalPieces) > 0 && ` Add any ${missingPieces(totalPieces)} more to complete your box.`}
        </p>
        <p className="mt-4 rounded-xl bg-accent/10 p-3 text-sm text-fg/75">
          No online payment. After you place the order, send it to us on WhatsApp and we confirm the wholesale price and delivery with you.
        </p>
        <Link href="/checkout" className="btn-primary mt-5 w-full">
          Checkout
        </Link>
        <Link href="/products" className="btn-link mt-4 w-full justify-center">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
