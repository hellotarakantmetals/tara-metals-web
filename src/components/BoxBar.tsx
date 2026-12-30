"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BOX_SIZE, boxes, missingPieces, totalQty } from "@/lib/box";
import { cart, useCart } from "@/lib/cart";
import { CART_ADDED_EVENT, type CartAdded } from "./AddToCartButton";
import { CheckIcon, CloseIcon, PlusIcon } from "./Icons";

const HIDE_AFTER_MS = 6000;

/**
 * The bar at the bottom of the page after something is added to the cart. A box takes any two
 * pieces, so the whole cart is counted. With a half-full box it stays and offers one more of the last product (adding any
 * other product fills the box too); once the box is full it says so and goes away by itself.
 */
export default function BoxBar() {
  const pathname = usePathname();
  const items = useCart();
  const [line, setLine] = useState<CartAdded | null>(null);

  useEffect(() => {
    const onAdded = (e: Event) => setLine({ ...(e as CustomEvent<CartAdded>).detail });
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    return () => window.removeEventListener(CART_ADDED_EVENT, onAdded);
  }, []);

  // Read from the cart itself, so the bar is right even after the cart is changed elsewhere.
  const item = line && items.find((i) => i.slug === line.slug && i.size === line.size);
  const total = totalQty(items);
  const missing = missingPieces(total);
  const complete = missing === 0;
  const shown = Boolean(item) && !/^\/(cart|checkout)/.test(pathname);

  useEffect(() => {
    if (!shown || !complete) return;
    const timer = window.setTimeout(() => setLine(null), HIDE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [shown, complete, total, line]);

  // Lets the WhatsApp button move up on phones while the bar is there.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-box-bar", shown);
    return () => document.documentElement.removeAttribute("data-box-bar");
  }, [shown]);

  const full = Math.floor(total / BOX_SIZE);
  const extra = total % BOX_SIZE;
  // Full boxes are named before the missing piece, so a buyer who just added a whole box sees that it counted.
  const [title, detail] = complete
    ? [full === 1 ? "1 box added to cart" : `${boxes(full)} in your cart`, "MOQ complete!"]
    : full
      ? [`${boxes(full)} complete + ${extra} extra item`, `Add any ${missing} more to fill the next box`]
      : [`Add any ${missing} more to complete your box`, `Your box has ${extra} of ${BOX_SIZE} items`];
  const action = "inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-canvas px-3 text-[13px] font-semibold text-accent transition hover:bg-surface sm:px-4 sm:text-sm";

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:bottom-8">
      {shown && item && (
        <div className="pointer-events-auto flex w-full max-w-[30rem] animate-fade-up items-center gap-2.5 rounded-full bg-cta py-2 pl-2 pr-2.5 sm:gap-3 text-cta-fg shadow-[0_18px_40px_-12px_rgba(60,0,0,0.55)] motion-reduce:animate-none">
          <span className="relative h-11 w-11 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt="" className="h-full w-full rounded-full object-cover" />
            {complete && (
              <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-canvas text-accent">
                <CheckIcon className="h-3 w-3" />
              </span>
            )}
          </span>
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block text-[13px] font-semibold sm:text-sm">
              {title}
            </span>
            {/* Left out on phones, so the bar stays two lines tall. */}
            <span className={`mt-0.5 truncate text-xs opacity-75 ${complete ? "block" : "hidden sm:block"}`}>{detail}</span>
          </p>
          {complete ? (
            <Link href="/cart" className={action}>
              View cart
            </Link>
          ) : (
            <button type="button" onClick={() => cart.setQty(item, item.qty + missing)} aria-label={`Add ${missing} more ${item.name}`} className={action}>
              <PlusIcon className="h-3.5 w-3.5" /> Add {missing}
            </button>
          )}
          <button type="button" onClick={() => setLine(null)} aria-label="Close" className="-ml-1 flex h-8 w-6 shrink-0 items-center justify-center opacity-70 transition hover:opacity-100">
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
