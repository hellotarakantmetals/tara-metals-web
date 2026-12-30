"use client";

import { useState } from "react";
import { MinusIcon, PlusIcon } from "../Icons";

const MAX_QTY = 100_000;

/** − 10 + box. Never goes below the minimum order. `compact` is the borderless one on product cards. */
export default function QtyStepper({ value, min, onChange, label, compact = false }: { value: number; min: number; onChange: (n: number) => void; label: string; compact?: boolean }) {
  // What is being typed. A half-typed or too small number is dropped when the buyer leaves the box.
  const [draft, setDraft] = useState<string | null>(null);

  const step = (n: number) => {
    setDraft(null);
    onChange(n);
  };
  const type = (text: string) => {
    setDraft(text);
    const n = Number(text);
    if (Number.isInteger(n) && n >= min && n <= MAX_QTY) onChange(n);
  };

  const button = `flex shrink-0 items-center justify-center hover:text-accent disabled:opacity-30 ${compact ? "h-10 w-9 text-accent" : "h-9 w-9 text-fg/80"}`;

  return (
    <div className={compact ? "flex h-10 w-full items-center justify-between rounded-full bg-accent/[0.06]" : "inline-flex h-11 items-center rounded-full border border-fg/15 bg-canvas-alt px-1"}>
      <button type="button" onClick={() => step(value - 1)} disabled={value <= min} aria-label={`Fewer ${label}`} className={button}>
        <MinusIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        value={draft ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => type(e.target.value)}
        onBlur={() => setDraft(null)}
        aria-label={`Quantity of ${label}`}
        className={`bg-transparent text-center text-base font-semibold text-fg [appearance:textfield] focus:outline-none sm:text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${compact ? "w-full min-w-0 focus-visible:ring-0 focus-visible:ring-offset-0" : "w-14"}`}
      />
      <button type="button" onClick={() => step(value + 1)} disabled={value >= MAX_QTY} aria-label={`More ${label}`} className={button}>
        <PlusIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}
