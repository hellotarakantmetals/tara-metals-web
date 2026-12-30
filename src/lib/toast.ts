"use client";

/**
 * The short messages in the bottom right corner that confirm what the visitor or the shop owner just did.
 * Call toast.success("…"), toast.info("…") or toast.error("…") from any click handler; <Toaster /> in the root
 * layout shows them. Pass an `id` for something that can be done many times in a row (such as a quantity button),
 * so its message is updated instead of piling up.
 */
import { useSyncExternalStore } from "react";

export type ToastKind = "success" | "info" | "error";
/** `n` goes up each time a message is shown again, which restarts its timer. */
export type ToastItem = { id: string; kind: ToastKind; text: string; n: number };

const MAX = 3;
const AFTER_RELOAD = "tm_toast_after_reload";
const EMPTY: ToastItem[] = [];
const listeners = new Set<() => void>();
let items: ToastItem[] = EMPTY;
let count = 0;

function update(next: ToastItem[]) {
  items = next;
  listeners.forEach((l) => l());
}

function show(kind: ToastKind, text: string, id = text) {
  if (!text) return;
  update([...items.filter((t) => t.id !== id), { id, kind, text, n: ++count }].slice(-MAX));
}

export const toast = {
  success: (text: string, id?: string) => show("success", text, id),
  info: (text: string, id?: string) => show("info", text, id),
  error: (text: string, id?: string) => show("error", text, id),
  dismiss: (id: string) => update(items.filter((t) => t.id !== id)),
  /** For actions that reload the page: the message is kept and shown once the new page is open. */
  afterReload(kind: ToastKind, text: string) {
    try {
      sessionStorage.setItem(AFTER_RELOAD, JSON.stringify({ kind, text }));
    } catch {
      // Private mode: the action still works, only its message is lost.
    }
  },
  /** Called by <Toaster /> when a page opens. */
  showAfterReload() {
    try {
      const saved = sessionStorage.getItem(AFTER_RELOAD);
      if (!saved) return;
      sessionStorage.removeItem(AFTER_RELOAD);
      const { kind, text } = JSON.parse(saved) as { kind: ToastKind; text: string };
      show(kind, text);
    } catch {
      // Nothing to show.
    }
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useToasts = () => useSyncExternalStore(subscribe, () => items, () => EMPTY);
