"use client";

import { BOX_SIZE, minPieces, type Unit } from "@/lib/box";

const OPTIONS: { unit: Unit; title: string }[] = [
  { unit: "piece", title: "1 piece" },
  { unit: "box", title: `Box of ${BOX_SIZE}` },
];

/** Single piece or box, on the product page. Hidden when the product's minimum is more than one box. */
export default function UnitChoice({ value, onChange, moq, label }: { value: Unit; onChange: (u: Unit) => void; moq?: number; label: string }) {
  if (minPieces(moq) > 1) return null;
  return (
    <div role="group" aria-label={`Order ${label} by`} className="flex flex-wrap gap-2">
      {OPTIONS.map((o) => (
        <button
          key={o.unit}
          type="button"
          aria-pressed={value === o.unit}
          onClick={() => onChange(o.unit)}
          className={`min-h-[40px] whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${
            value === o.unit ? "border-cta bg-cta font-semibold text-cta-fg" : "border-fg/15 text-fg/90 hover:border-accent/60 hover:text-accent"
          }`}
        >
          {o.title}
        </button>
      ))}
    </div>
  );
}
