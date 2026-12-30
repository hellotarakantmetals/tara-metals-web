"use client";

import { useState } from "react";
import { boxInfo, boxesOf } from "@/lib/box";
import { cart } from "@/lib/cart";
import type { StoreProduct } from "@/lib/shopify/types";
import { toast } from "@/lib/toast";
import { CartIcon, CheckIcon } from "./Icons";

/** Fired after something is added, so the bar at the bottom of the page can show what is in the cart. */
export const CART_ADDED_EVENT = "tm:cart-added";
export type CartAdded = { slug: string; size: string; boxes: number };

/** Adds a product (in the chosen size and number of boxes) to the cart. */
export default function AddToCartButton({
  product,
  size,
  boxes,
  look = "btn-primary",
  className = "",
}: {
  product: StoreProduct;
  size?: string;
  boxes: number;
  look?: "btn-primary" | "btn-marigold";
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const sizes = product.variants.length > 1 ? product.variants.map((v) => v.title) : [];
  const disabled = !product.availableForSale;

  function add() {
    const chosen = sizes.length ? size || sizes[0] : "";
    cart.add({
      slug: product.slug,
      name: product.name,
      sku: product.sku,
      size: chosen,
      sizes,
      ...boxInfo(product),
      boxes,
      image: product.photo ?? product.image,
    });
    toast.success(`Added to cart: ${product.name}${chosen ? ` (${chosen})` : ""}, ${boxesOf(boxes, product.piecesPerBox)}`, `added:${product.slug}|${chosen}`);
    setAdded(true);
    window.dispatchEvent(new CustomEvent<CartAdded>(CART_ADDED_EVENT, { detail: { slug: product.slug, size: chosen, boxes } }));
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button type="button" onClick={add} disabled={disabled} className={`${look} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}>
      {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4" />}
      {disabled ? "Out of stock" : added ? "Added" : "Add to cart"}
    </button>
  );
}
