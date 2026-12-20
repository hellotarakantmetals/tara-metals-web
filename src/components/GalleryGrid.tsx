"use client";

import { useCallback, useEffect, useState } from "react";
import SmartImage from "./SmartImage";
import { CloseIcon } from "./Icons";

/** `square` keeps a photo in a 1:1 tile (never the tall 4:5 one) so a brand logo or caption baked into it isn't cropped. */
export type GalleryItem = { src: string; fallback: string; alt: string; caption: string; tag: string; square?: boolean };

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const tags = ["All", ...Array.from(new Set(items.map((i) => i.tag)))];
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = tag === "All" ? items : items.filter((i) => i.tag === tag);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)), [shown.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  const current = open !== null ? shown[open] : null;

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            aria-pressed={tag === t}
            className={`min-h-[44px] rounded-full border px-4 text-sm transition ${tag === t ? "border-cta bg-cta text-cta-fg" : "border-fg/15 text-fg/80 hover:border-accent/60"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {shown.map((it, i) => (
          <li key={it.src + i} className="mb-5 break-inside-avoid">
            <button onClick={() => setOpen(i)} className="card rounded-none group block w-full overflow-hidden text-left" aria-label={`Open image: ${it.caption}`}>
              <div className={`relative overflow-hidden ${i % 3 === 0 && !it.square ? "aspect-[4/5]" : "aspect-square"}`}>
                <SmartImage src={it.src} fallback={it.fallback} alt={it.alt} className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 640px) 100vw, 33vw" />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-sm text-fg/90">{it.caption}</span>
                <span className="shrink-0 text-[11px] uppercase tracking-widest text-accent">{it.tag}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.caption} className="theme-dark fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4" onClick={close}>
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[4/3] overflow-hidden border border-accent/30 bg-canvas">
              <SmartImage src={current.src} fallback={current.fallback} alt={current.alt} className="object-contain" sizes="90vw" />
            </div>
            <p className="mt-3 text-center text-fg/90">{current.caption}</p>
            <button onClick={close} className="absolute -top-3 right-0 flex h-11 w-11 -translate-y-full items-center justify-center rounded-full border border-accent/40 text-accent" aria-label="Close">
              <CloseIcon />
            </button>
            <div className="mt-4 flex justify-center gap-3">
              <button onClick={() => step(-1)} className="btn-outline !py-2">‹ Previous</button>
              <button onClick={() => step(1)} className="btn-outline !py-2">Next ›</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
