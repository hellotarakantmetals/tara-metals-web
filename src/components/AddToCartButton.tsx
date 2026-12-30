"use client";

import { useState } from "react";
import { minPieces } from "@/lib/box";
import { cart } from "@/lib/cart";
import type { StoreProduct } from "@/lib/shopify/types";
import { CartIcon, CheckIcon } from "./Icons";

/** Fired after something is added, so the header can say "Added to cart". */
export const CART_ADDED_EVENT = "tm:cart-added";

/** Adds a product (in the chosen size and quantity) to the cart. */
export default function AddToCartButton({
  product,
  size,
  qty,
  className = "",
}: {
  product: StoreProduct;
  size?: string;
  qty?: number;
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const sizes = product.variants.length > 1 ? product.variants.map((v) => v.title) : [];
  const disabled = !product.availableForSale;

  function add() {
    cart.add({
      slug: product.slug,
      name: product.name,
      sku: product.sku,
      size: sizes.length ? size || sizes[0] : "",
      sizes,
      moq: minPieces(product.moq),
      qty,
      image: product.photo ?? product.image,
    });
    setAdded(true);
    window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { name: product.name } }));
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button type="button" onClick={add} disabled={disabled} className={`btn-primary disabled:cursor-not-allowed disabled:opacity-50 ${className}`}>
      {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4" />}
      {disabled ? "Out of stock" : added ? "Added" : "Add to cart"}
    </button>
  );
}
