"use client";

import { Children, useRef, type ReactNode } from "react";
import { ArrowRightIcon } from "../Icons";

export default function Carousel({
  children,
  label,
  className = "",
  itemClassName = "",
}: {
  children: ReactNode;
  label: string;
  className?: string;
  itemClassName?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const arrow =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-burgundy text-bone shadow-lift transition hover:opacity-90 md:flex";

  return (
    <div className={`relative ${className}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <div className={`shrink-0 snap-start ${itemClassName}`}>{child}</div>
        ))}
      </div>
      <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className={`${arrow} -left-5`}>
        <ArrowRightIcon className="h-4 w-4 rotate-180" />
      </button>
      <button type="button" aria-label="Next" onClick={() => scroll(1)} className={`${arrow} -right-5`}>
        <ArrowRightIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
