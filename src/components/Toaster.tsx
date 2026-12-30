"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast, useToasts, type ToastItem } from "@/lib/toast";
import { CheckIcon, CloseIcon } from "./Icons";

/** Messages close by themselves after 2 seconds. Errors stay longer, because they say what to fix. */
const SHOW_MS = { success: 2000, info: 2000, error: 8000 };

/** Links that leave the website say what is opening, wherever they are on the site. */
const LINKS: [RegExp, string][] = [
  [/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, "Opening WhatsApp…"],
  [/^tel:/, "Opening your phone app…"],
  [/^mailto:/, "Opening your email app…"],
  [/^https:\/\/(maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps)/, "Opening Google Maps…"],
];

/** Add data-toast="…" to a link or button in a server component to give it its own message. */
function onLinkClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-toast], a[href]");
  if (!el) return;
  const text =
    el.dataset.toast ??
    LINKS.find(([match]) => match.test(el.getAttribute("href") ?? ""))?.[1] ??
    (el.getAttribute("target") === "_blank" ? "Opened in a new tab" : "");
  toast.info(text, "link");
}

export default function Toaster() {
  const items = useToasts();
  const pathname = usePathname();

  useEffect(() => {
    toast.showAfterReload();
    document.addEventListener("click", onLinkClick);
    return () => document.removeEventListener("click", onLinkClick);
  }, []);

  // Sits above whatever is already at the bottom right: the WhatsApp button and the box bar on the website, the tab
  // bar on phones and the product form's save bar in the admin. On the cart and checkout pages it goes beside the
  // WhatsApp button instead, because the order button is right above it.
  const place = pathname.startsWith("/admin/products")
    ? "bottom-40 md:right-8"
    : pathname.startsWith("/admin")
      ? "bottom-24 md:right-8 lg:bottom-6"
      : pathname === "/cart" || pathname === "/checkout"
        ? "bottom-24 md:bottom-6 md:right-28"
        : "bottom-24 max-md:[html[data-box-bar]_&]:bottom-40 md:right-8";

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className={`pointer-events-none fixed right-4 z-[80] flex w-[min(22rem,calc(100vw-2rem))] flex-col items-end gap-2 print:hidden ${place}`}
    >
      {items.map((t) => (
        <ToastCard key={t.id} item={t} />
      ))}
    </div>
  );
}

function ToastCard({ item }: { item: ToastItem }) {
  const { id, kind, text, n } = item;
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => toast.dismiss(id), SHOW_MS[kind]);
    return () => window.clearTimeout(timer);
  }, [id, kind, n, paused]);

  return (
    <div
      data-kind={kind}
      // Only a real mouse pauses it: a tap would leave it paused for good.
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className="pointer-events-auto flex max-w-full animate-[slide-in-right_0.35s_cubic-bezier(0.22,1,0.36,1)_both] items-start gap-3 rounded-2xl border border-bone/25 bg-burgundy py-3 pl-3 pr-2 text-sm text-bone shadow-lift"
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold leading-none ${kind === "error" ? "bg-red-300 text-red-950" : "bg-marigold text-burgundy"}`}
      >
        {kind === "success" ? <CheckIcon className="h-3.5 w-3.5" /> : kind === "error" ? "!" : "i"}
      </span>
      {/* A new element for each message, because Google's page translator changes the text inside the old one. */}
      <p key={n} className="min-w-0 self-center break-words leading-snug">
        {kind === "error" && <span className="sr-only">Problem: </span>}
        {text}
      </p>
      <button
        type="button"
        onClick={() => toast.dismiss(id)}
        aria-label="Close message"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-bone/70 transition hover:text-marigold"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
