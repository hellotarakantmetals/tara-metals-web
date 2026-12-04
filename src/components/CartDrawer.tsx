"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";
import { CartIcon, CloseIcon, LockIcon, MinusIcon, PlusIcon, TrashIcon } from "./Icons";
import SmartImage from "./SmartImage";

export default function CartDrawer() {
  const { cart, isOpen, isLoading, isShopifyLive, error, closeCart, updateQuantity, removeItem, clearError } = useCart();
  const [showSetupNotice, setShowSetupNotice] = useState(false);

  useEffect(() => {
    if (!isOpen) setShowSetupNotice(false);
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const lines = cart?.lines ?? [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={closeCart} aria-hidden="true" />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gold/25 bg-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-600 px-6 py-5">
          <div className="flex items-center gap-3">
            <CartIcon className="h-5 w-5 text-gold" />
            <h2 className="font-display text-xl text-white">Your Cart ({cart?.totalQuantity ?? 0})</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-500 text-white/70 transition hover:border-gold hover:text-gold"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-2 border-b border-kumkum/40 bg-kumkum/15 px-6 py-3 text-xs text-kumkum-400">
            <span>{error}</span>
            <button type="button" onClick={clearError} className="underline">Dismiss</button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-ink-800 text-gold">
                <CartIcon className="h-7 w-7" />
              </span>
              <p className="mt-5 font-display text-xl text-white">Your cart is empty</p>
              <p className="mt-2 max-w-xs text-sm text-white/60">
                Explore our brass, copper and kansa cookware, idols and pooja essentials.
              </p>
              <Link href="/products" onClick={closeCart} className="btn-gold mt-6">
                Browse Catalogue
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-ink-600">
              {lines.map((line) => (
                <li key={line.id} className="flex gap-4 py-5 first:pt-0">
                  <Link
                    href={`/products/${line.merchandise.product.handle}`}
                    onClick={closeCart}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ink-600 bg-ink-800"
                  >
                    <SmartImage
                      src={line.merchandise.image?.url}
                      fallback="/images/products/brass-thali.svg"
                      alt={line.merchandise.image?.altText || line.merchandise.product.title}
                      sizes="80px"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${line.merchandise.product.handle}`}
                        onClick={closeCart}
                        className="truncate font-display text-base text-white hover:text-gold"
                      >
                        {line.merchandise.product.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(line.id)}
                        disabled={isLoading}
                        aria-label={`Remove ${line.merchandise.product.title}`}
                        className="shrink-0 text-white/40 transition hover:text-kumkum-400 disabled:opacity-40"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    {line.merchandise.title && line.merchandise.title !== "Default Title" && (
                      <p className="mt-0.5 text-xs text-white/55">{line.merchandise.title}</p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center rounded-full border border-ink-500 bg-ink-800">
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          disabled={isLoading}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center text-white/70 hover:text-gold disabled:opacity-40"
                        >
                          <MinusIcon className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[2rem] text-center text-xs font-medium text-white">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.id, line.quantity + 1)}
                          disabled={isLoading}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center text-white/70 hover:text-gold disabled:opacity-40"
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-gold">{formatPrice(line.cost.totalAmount)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && cart && (
          <div className="border-t border-ink-600 bg-ink-800/80 px-6 py-5">
            <div className="flex items-center justify-between text-base">
              <span className="text-white/70">Subtotal</span>
              <span className="font-display text-xl text-gold">{formatPrice(cart.cost.subtotalAmount)}</span>
            </div>
            <p className="mt-1.5 text-xs text-white/45">
              Shipping, GST taxes and discount codes calculated at Shopify Checkout.
            </p>

            {isShopifyLive && cart.checkoutUrl ? (
              <a
                href={cart.checkoutUrl}
                className="btn-red mt-5 w-full"
              >
                <LockIcon className="h-4 w-4" /> Proceed to Shopify Checkout
              </a>
            ) : (
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowSetupNotice(true)}
                  className="btn-red w-full"
                >
                  <LockIcon className="h-4 w-4" /> Proceed to Shopify Checkout
                </button>
                {showSetupNotice && (
                  <p className="rounded-xl border border-gold/30 bg-ink-900 p-3 text-xs leading-relaxed text-white/75">
                    Preview cart is active. Add <code className="text-gold">SHOPIFY_STORE_DOMAIN</code> and{" "}
                    <code className="text-gold">SHOPIFY_STOREFRONT_ACCESS_TOKEN</code> in <code className="text-gold">.env.local</code>{" "}
                    to enable live Shopify Checkout.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
