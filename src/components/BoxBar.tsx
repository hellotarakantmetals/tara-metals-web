"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { boxes, totalText } from "@/lib/box";
import { useCart } from "@/lib/cart";
import { CART_ADDED_EVENT, type CartAdded } from "./AddToCartButton";
import { CheckIcon, CloseIcon } from "./Icons";

const HIDE_AFTER_MS = 6000;

/** The bar at the bottom of the page after something is added: how many boxes were added, what the cart holds now, and a link to it. */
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
  const shown = Boolean(item) && !/^\/(cart|checkout)/.test(pathname);

  useEffect(() => {
    if (!shown) return;
    const timer = window.setTimeout(() => setLine(null), HIDE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [shown, line]);

  // Lets the WhatsApp button move up on phones while the bar is there.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-box-bar", shown);
    return () => document.documentElement.removeAttribute("data-box-bar");
  }, [shown]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:bottom-8">
      {shown && line && item && (
        <div className="pointer-events-auto flex w-full max-w-[30rem] animate-fade-up items-center gap-2.5 rounded-full bg-burgundy py-2 pl-2 pr-2.5 sm:gap-3 text-bone shadow-[0_18px_40px_-12px_rgb(var(--burgundy)/0.6)] motion-reduce:animate-none">
          <span className="relative h-11 w-11 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt="" className="h-full w-full rounded-full object-cover" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-bone text-burgundy">
              <CheckIcon className="h-3 w-3" />
            </span>
          </span>
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block text-[13px] font-semibold sm:text-sm">{boxes(line.boxes)} added to cart</span>
            <span className="mt-0.5 block truncate text-xs opacity-75">In your cart: {totalText(items)}</span>
          </p>
          <Link
            href="/cart"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-bone px-3 text-[13px] font-semibold text-burgundy transition hover:bg-marigold sm:px-4 sm:text-sm"
          >
            View cart
          </Link>
          <button type="button" onClick={() => setLine(null)} aria-label="Close" className="-ml-1 flex h-8 w-6 shrink-0 items-center justify-center opacity-70 transition hover:opacity-100">
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
