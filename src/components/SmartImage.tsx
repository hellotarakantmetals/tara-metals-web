"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = {
  src?: string;
  fallback: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Fills its (relatively positioned) parent. Shows the real/stock photo when it
 * loads and swaps to the on-brand SVG placeholder if it fails — so a moved or
 * deleted photo never shows as a broken image.
 */
export default function SmartImage({ src, fallback, alt, className, sizes, priority }: Props) {
  const [current, setCurrent] = useState(src || fallback);
  const ref = useRef<HTMLImageElement>(null);
  const isSvg = current.endsWith(".svg");
  const isRemote = current.startsWith("http");

  // An image can fail before React hydrates, in which case onError never fires.
  // Check once on mount and fall back if the browser already gave up on it.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0 && current !== fallback) setCurrent(fallback);
  }, [current, fallback]);

  return (
    <Image
      ref={ref}
      src={current}
      alt={alt}
      fill
      sizes={sizes ?? "(max-width: 768px) 100vw, 33vw"}
      priority={priority}
      // Remote stock photos are already compressed by the CDN; SVGs need no optimisation.
      unoptimized={isSvg || isRemote}
      className={className ?? "object-cover"}
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
}
