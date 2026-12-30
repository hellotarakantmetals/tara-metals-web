"use client";

import { useState } from "react";
import { MAX_BOXES } from "@/lib/box";
import { MinusIcon, PlusIcon } from "../Icons";

/**
 * − 10 boxes +. Never goes below the minimum order. `compact` is the borderless one that fills its place on product
 * cards. `dark` is burgundy and shows only the number, with `prefix` ("Qty") in front of it.
 */
export default function QtyStepper({
  value,
  min,
  onChange,
  label,
  compact = false,
  dark = false,
  prefix,
}: {
  value: number;
  min: number;
  onChange: (boxes: number) => void;
  label: string;
  compact?: boolean;
  dark?: boolean;
  prefix?: string;
}) {
  // What is being typed. A half-typed or too small number is dropped when the buyer leaves the field.
  const [draft, setDraft] = useState<string | null>(null);

  const step = (n: number) => {
    setDraft(null);
    onChange(n);
  };
  const type = (text: string) => {
    setDraft(text);
    const n = Number(text);
    if (Number.isInteger(n) && n >= min && n <= MAX_BOXES) onChange(n);
  };

  const shown = draft ?? String(value);
  const button = `flex shrink-0 items-center justify-center ${dark ? "transition enabled:hover:text-marigold disabled:opacity-40" : "hover:text-burgundy disabled:opacity-30"} ${
    compact ? "h-10 w-8" : "h-9 w-9"
  } ${dark ? "" : compact ? "text-burgundy" : "text-burgundy/80"}`;
  const shape = compact ? "flex h-10 w-full items-center justify-between rounded-full" : "inline-flex items-center rounded-full";
  const look = dark ? `bg-burgundy text-bone ${compact ? "" : "h-10 pr-1"}` : compact ? "bg-burgundy/[0.06] text-burgundy" : "h-11 border border-burgundy/20 bg-bone px-1 text-burgundy";

  return (
    <div className={`${shape} ${look}`}>
      {prefix && (
        <span aria-hidden className="pl-4 pr-1 text-base sm:text-sm">
          {prefix}
        </span>
      )}
      <button type="button" onClick={() => step(value - 1)} disabled={value <= min} aria-label={`Fewer boxes of ${label}`} className={button}>
        <MinusIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      {/* On a very narrow card the word "box" wraps out of sight, so the number itself is never cut off. */}
      <label className={`flex h-9 cursor-text flex-wrap justify-center gap-x-1 overflow-hidden leading-9 ${compact ? "min-w-0 flex-1" : dark ? "min-w-[2.5rem]" : "w-28"}`}>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={MAX_BOXES}
          value={shown}
          onFocus={(e) => e.target.select()}
          onChange={(e) => type(e.target.value)}
          onBlur={() => setDraft(null)}
          aria-label={`Boxes of ${label}`}
          style={{ width: `${Math.max(1, shown.length) + 0.4}ch` }}
          className={`h-9 bg-transparent p-0 text-center text-base ${dark ? "" : "font-semibold"} [appearance:textfield] focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
        />
        {!dark && (
          <span aria-hidden className={compact ? "text-xs leading-9" : "text-sm leading-9"}>
            {Number(shown) === 1 ? "box" : "boxes"}
          </span>
        )}
      </label>
      <button type="button" onClick={() => step(value + 1)} disabled={value >= MAX_BOXES} aria-label={`More boxes of ${label}`} className={button}>
        <PlusIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}
