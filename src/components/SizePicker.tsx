"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CheckIcon } from "./Icons";

export type SizeOption = { title: string; available: boolean };

/** The size dropdown on product cards. It opens upwards, because the card cuts off anything below its edge. `dark` makes it burgundy. */
export default function SizePicker({ options, value, onChange, label, dark = false }: { options: SizeOption[]; value: string; onChange: (size: string) => void; label: string; dark?: boolean }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  // Keeps the highlighted size in view in a long list, without scrolling the page.
  useEffect(() => {
    const ul = list.current;
    const li = ul?.children[active] as HTMLElement | undefined;
    if (!open || !ul || !li) return;
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
  }, [open, active]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.title === value)));
    setOpen(true);
  };
  const pick = (o?: SizeOption) => {
    if (!o?.available) return;
    onChange(o.title);
    setOpen(false);
  };
  const move = (step: number) => {
    let i = active + step;
    while (options[i] && !options[i].available) i += step;
    if (options[i]) setActive(i);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Tab") return setOpen(false);
    if (!["ArrowDown", "ArrowUp", "Enter", " ", "Escape"].includes(e.key)) return;
    if (e.key === "Escape" && !open) return;
    e.preventDefault();
    if (!open) show();
    else if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else pick(options[active]);
  };

  const look = dark
    ? `text-bone ${open ? "bg-burgundy/90" : "bg-burgundy hover:bg-burgundy/90"}`
    : `font-medium text-burgundy ${open ? "bg-burgundy/[0.12]" : "bg-burgundy/[0.06] hover:bg-burgundy/[0.12]"}`;

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={`Size of ${label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex h-10 w-full items-center justify-between gap-1 rounded-full pl-3 pr-2.5 text-sm transition ${look}`}
      >
        <span className="min-w-0 truncate">
          <span className={dark ? "" : "font-normal text-burgundy/70"}>Size</span> {value}
        </span>
        <svg aria-hidden viewBox="0 0 12 12" className={`h-2.5 w-2.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={`Sizes of ${label}`}
          className="absolute bottom-full left-0 z-30 mb-2 max-h-52 min-w-full overflow-y-auto overscroll-contain rounded-2xl bg-bone p-1.5 text-left text-sm shadow-[0_16px_40px_-10px_rgb(var(--burgundy)/0.35)] ring-1 ring-burgundy/15 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {options.map((o, i) => {
            const selected = o.title === value;
            return (
              <li
                key={o.title}
                id={`${id}-${i}`}
                role="option"
                aria-selected={selected}
                aria-disabled={!o.available}
                onClick={() => pick(o)}
                onPointerMove={() => o.available && setActive(i)}
                className={`flex h-9 cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-xl px-3 ${
                  !o.available ? "cursor-not-allowed text-burgundy/50 line-through" : selected ? "font-semibold text-burgundy" : "text-burgundy/80"
                } ${i === active && o.available ? "bg-burgundy/[0.08]" : ""}`}
              >
                {o.title}
                {selected && <CheckIcon className="h-3.5 w-3.5 shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
