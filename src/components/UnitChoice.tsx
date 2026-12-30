"use client";

import { BOX_SIZE, minPieces, type Unit } from "@/lib/box";

const OPTIONS: { unit: Unit; title: string }[] = [
  { unit: "piece", title: "1 piece" },
  { unit: "box", title: `Box of ${BOX_SIZE}` },
];

/**
 * Single piece or box. Small chips on product cards; on the product page (`large`) they match the size buttons.
 * Hidden when the product's minimum is more than one box.
 */
export default function UnitChoice({ value, onChange, moq, label, large = false }: { value: Unit; onChange: (u: Unit) => void; moq?: number; label: string; large?: boolean }) {
  if (minPieces(moq) > 1) return null;
  const shape = large ? "min-h-[40px] rounded-full px-4 py-2" : "h-10 rounded-md px-2";
  const on = large ? "border-cta bg-cta font-semibold text-cta-fg" : "border-accent bg-accent/[0.06] font-medium text-accent";
  const off = large ? "border-fg/15 text-fg/90 hover:border-accent/60 hover:text-accent" : "border-fg/15 text-fg/65 hover:border-fg/40";
  return (
    <div role="group" aria-label={`Order ${label} by`} className={large ? "flex flex-wrap gap-2" : "grid min-w-0 flex-1 grid-cols-2 gap-2"}>
      {OPTIONS.map((o) => (
        <button
          key={o.unit}
          type="button"
          aria-pressed={value === o.unit}
          onClick={() => onChange(o.unit)}
          className={`whitespace-nowrap border text-sm transition ${shape} ${value === o.unit ? on : off}`}
        >
          {o.title}
        </button>
      ))}
    </div>
  );
}
