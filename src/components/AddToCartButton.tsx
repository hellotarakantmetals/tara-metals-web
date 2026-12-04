"use client";

import { useState } from "react";
import type { StoreProduct } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";
import { CartIcon, CheckIcon } from "./Icons";

type Props = {
  product: StoreProduct;
  variantId?: string;
  quantity?: number;
  label?: string;
  className?: string;
  variant?: "red" | "gold" | "outline";
};

export default function AddToCartButton({
  product,
  variantId,
  quantity = 1,
  label = "Add to Cart",
  className = "",
  variant = "gold",
}: Props) {
  const { addItem, isLoading } = useCart();
  const [added, setAdded] = useState(false);

  const selectedVariant =
    (variantId ? product.variants.find((v) => v.id === variantId) : undefined) ?? product.variants[0];

  const available = Boolean(selectedVariant?.availableForSale);

  const handleClick = async () => {
    if (!selectedVariant || !available || isLoading) return;

    await addItem({
      merchandiseId: selectedVariant.id,
      quantity,
      productId: product.id,
      productHandle: product.slug,
      productTitle: product.name,
      variantTitle: selectedVariant.title,
      sku: selectedVariant.sku,
      price: selectedVariant.price,
      image: selectedVariant.image ?? product.images[0] ?? { url: product.photo ?? product.image, altText: product.name },
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const baseClass = variant === "outline" ? "btn-outline" : variant === "red" ? "btn-red" : "btn-primary";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!available || isLoading}
      className={`${baseClass} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4" />}
      {!available ? "Out of Stock" : added ? "Added to Cart" : label}
    </button>
  );
}
