"use client";

import { MinusIcon, PlusIcon } from "../Icons";

/** − 10 + box. Never goes below the minimum order. */
export default function QtyStepper({ value, min, onChange, label }: { value: number; min: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-11 items-center rounded-full border border-fg/15 bg-canvas-alt px-1">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${label}`} className="flex h-9 w-9 items-center justify-center text-fg/80 hover:text-accent disabled:opacity-30">
        <MinusIcon className="h-4 w-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || min)}
        aria-label={`Quantity of ${label}`}
        className="w-14 bg-transparent text-center text-base font-semibold text-fg focus:outline-none sm:text-sm"
      />
      <button type="button" onClick={() => onChange(value + 1)} aria-label={`More ${label}`} className="flex h-9 w-9 items-center justify-center text-fg/80 hover:text-accent">
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
