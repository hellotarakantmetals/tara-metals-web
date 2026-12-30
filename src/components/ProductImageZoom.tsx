"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon, CloseIcon, MinusIcon, PlusIcon } from "./Icons";
import SmartImage from "./SmartImage";

type Img = { url: string; alt: string };

const MAX = 4;
const clampScale = (s: number) => Math.min(MAX, Math.max(1, s));

const SearchIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
  </svg>
);

/** The big product photo. Clicking or tapping it opens the photo full screen, where it can be zoomed in. */
export default function ProductImageZoom({ images, index, fallback }: { images: Img[]; index: number; fallback: string }) {
  const current = images[index] ?? images[0];
  const [open, setOpen] = useState(false);
  if (!current) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative block aspect-square w-full cursor-zoom-in overflow-hidden border border-burgundy/30 bg-burgundy/[0.06]"
        aria-label={`Zoom in on ${current.alt}`}
      >
        <SmartImage key={current.url} src={current.url} fallback={fallback} alt={current.alt} priority sizes="(max-width: 1024px) 100vw, 50vw" />
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-burgundy/80 px-3 py-1.5 text-xs font-semibold text-bone backdrop-blur-sm">
          <SearchIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Click to zoom</span>
          <span className="sm:hidden">Tap to zoom</span>
        </span>
      </button>
      {open && <Lightbox images={images} start={index} fallback={fallback} onClose={() => setOpen(false)} />}
    </>
  );
}

function Lightbox({ images, start, fallback, onClose }: { images: Img[]; start: number; fallback: string; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const lastTap = useRef(0);
  const many = images.length > 1;
  const img = images[i] ?? images[0]!;

  /** Keeps the zoomed photo from being dragged off screen. */
  const clampPos = useCallback((x: number, y: number, s: number) => {
    const el = imgRef.current;
    if (!el || s <= 1) return { x: 0, y: 0 };
    const mx = (el.offsetWidth * (s - 1)) / 2;
    const my = (el.offsetHeight * (s - 1)) / 2;
    return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  }, []);

  const zoomTo = useCallback(
    (s: number) => {
      const next = clampScale(s);
      setScale(next);
      setPos((p) => clampPos(p.x, p.y, next));
    },
    [clampPos],
  );

  const go = useCallback(
    (step: number) => {
      setI((n) => (n + step + images.length) % images.length);
      setScale(1);
      setPos({ x: 0, y: 0 });
    },
    [images.length],
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && many) go(1);
      else if (e.key === "ArrowLeft" && many) go(-1);
      else if (e.key === "+" || e.key === "=") zoomTo(scale + 0.5);
      else if (e.key === "-") zoomTo(scale - 0.5);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, go, zoomTo, scale, many]);

  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      pinch.current = { dist: distance(), scale };
      drag.current = null;
    } else {
      drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, moved: false };
      setDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      zoomTo((pinch.current.scale * distance()) / (pinch.current.dist || 1));
    } else if (drag.current) {
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.current.moved = true;
      if (scale > 1) setPos(clampPos(drag.current.px + dx, drag.current.py + dy, scale));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const wasPinch = pinch.current !== null;
    if (pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (wasPinch || !d) return;
    // A swipe at normal size moves to the next or previous photo.
    const dx = e.clientX - d.x;
    if (scale === 1 && many && Math.abs(dx) > 60) return go(dx < 0 ? 1 : -1);
    if (d.moved) return;
    const now = Date.now();
    if (now - lastTap.current < 300) {
      zoomTo(scale > 1 ? 1 : 2.5);
      lastTap.current = 0;
    } else lastTap.current = now;
  };

  const btn = "flex h-11 w-11 items-center justify-center rounded-full bg-bone/10 text-bone transition hover:bg-bone/20 disabled:opacity-40";
  const src = failed[img.url] ? fallback : img.url;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Photo: ${img.alt}`} className="fixed inset-0 z-[200] flex flex-col bg-burgundy">
      <div className="flex items-center justify-between gap-3 p-3 sm:p-4">
        <p className="text-sm text-bone/70">{many ? `${i + 1} / ${images.length}` : ""}</p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => zoomTo(scale - 0.75)} disabled={scale <= 1} className={btn} aria-label="Zoom out">
            <MinusIcon className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => zoomTo(scale + 0.75)} disabled={scale >= MAX} className={btn} aria-label="Zoom in">
            <PlusIcon className="h-5 w-5" />
          </button>
          <button ref={closeRef} type="button" onClick={onClose} className={btn} aria-label="Close">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 pb-2 sm:px-16"
        onClick={(e) => {
          if (e.target === e.currentTarget && scale === 1) onClose();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          key={img.url}
          src={src}
          alt={img.alt}
          draggable={false}
          onError={() => setFailed((f) => ({ ...f, [img.url]: true }))}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={(e) => zoomTo(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15))}
          className={`max-h-full max-w-full select-none object-contain ${scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
          style={{
            touchAction: "none",
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            transition: dragging ? "none" : "transform 0.2s ease-out",
          }}
        />

        {many && (
          <>
            <button type="button" onClick={() => go(-1)} className={`${btn} absolute left-2 top-1/2 hidden -translate-y-1/2 sm:flex`} aria-label="Previous photo">
              <ArrowRightIcon className="h-5 w-5 rotate-180" />
            </button>
            <button type="button" onClick={() => go(1)} className={`${btn} absolute right-2 top-1/2 hidden -translate-y-1/2 sm:flex`} aria-label="Next photo">
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      <p className="px-4 pb-4 text-center text-xs text-bone/70">
        <span className="hidden sm:inline">Double-click, scroll or use + / − to zoom · drag to move around</span>
        <span className="sm:hidden">Pinch or double-tap to zoom · drag to move{many ? " · swipe for more photos" : ""}</span>
      </p>
    </div>,
    document.body,
  );
}
