"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";

/**
 * English / मराठी / हिंदी switcher. English is the default and needs nothing extra.
 * Choosing Marathi or Hindi stores Google's "googtrans" cookie and reloads; on the next load Google's page
 * translator (translate.google.com element.js) translates everything on the page, including products and
 * FAQs added later in the admin. The script only loads for visitors who picked Marathi or Hindi, so English
 * pages, page speed and Google Search are unaffected.
 */
const LANGS = [
  { code: "en", label: "English", short: "EN" },
  { code: "mr", label: "मराठी", short: "मरा" },
  { code: "hi", label: "हिंदी", short: "हिं" },
] as const;
type Code = (typeof LANGS)[number]["code"];

function currentLang(): Code {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/(\w+)/);
  const code = m?.[1];
  return code === "mr" || code === "hi" ? code : "en";
}

/** Set (or clear) the cookie on this host and on the parent domain, where Google may also have stored one. */
function setLangCookie(code: Code) {
  const host = window.location.hostname;
  const parts = host.split(".");
  const parent = parts.length > 2 ? `.${parts.slice(-2).join(".")}` : "";
  const value = code === "en" ? "" : `/en/${code}`;
  const expiry = code === "en" ? "; expires=Thu, 01 Jan 1970 00:00:00 GMT" : "; max-age=31536000";
  for (const domain of ["", `; domain=${host}`, parent ? `; domain=${parent}` : ""]) {
    document.cookie = `googtrans=${value}; path=/${domain}${expiry}`;
  }
}

/**
 * Google's translator swaps text nodes for <font> elements behind React's back, which makes React throw when it
 * later updates those nodes. These guards (the standard fix from the React issue tracker) turn that into a no-op.
 */
function guardReactAgainstTranslator() {
  const w = window as unknown as { __tmTranslateGuard?: boolean };
  if (w.__tmTranslateGuard) return;
  w.__tmTranslateGuard = true;
  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insertBefore.call(this, node, ref) as T;
  };
}

function loadTranslator() {
  if (document.getElementById("google-translate-script")) return;
  guardReactAgainstTranslator();
  const w = window as unknown as {
    googleTranslateElementInit?: () => void;
    google?: { translate: { TranslateElement: new (opts: object, id: string) => unknown } };
  };
  w.googleTranslateElementInit = () => {
    if (w.google) new w.google.translate.TranslateElement({ pageLanguage: "en", includedLanguages: "en,mr,hi", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.id = "google-translate-script";
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true;
  document.body.appendChild(s);
}

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const [lang, setLang] = useState<Code>("en");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const code = currentLang();
    setLang(code);
    if (code !== "en") loadTranslator();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function choose(code: Code) {
    setOpen(false);
    if (code === lang) return;
    setLangCookie(code);
    toast.afterReload("success", `Language changed to ${LANGS.find((l) => l.code === code)?.label}`);
    window.location.reload();
  }

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    // "notranslate" keeps the language names themselves from being translated.
    <div ref={box} className={`notranslate relative ${className}`} translate="no">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}. Change language`}
        className="inline-flex h-9 items-center gap-1 rounded-full border border-burgundy/30 bg-bone px-2 text-sm min-[360px]:px-2.5 font-semibold text-burgundy transition hover:bg-marigold hover:border-burgundy/60 min-[360px]:h-10 sm:h-11 sm:gap-2 sm:px-4"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-burgundy max-sm:hidden" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
        </svg>
        <span className="sm:hidden">{current.short}</span>
        <span className="hidden sm:inline">{current.label}</span>
        <svg viewBox="0 0 20 20" className={`h-4 w-4 text-burgundy/70 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
        </svg>
      </button>

      {open && (
        <ul role="listbox" aria-label="Choose language" className="absolute right-0 top-full z-[60] mt-2 w-44 overflow-hidden rounded-2xl border border-burgundy/20 bg-bone py-1.5 shadow-xl">
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                onClick={() => choose(l.code)}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[15px] transition hover:bg-burgundy/10 ${l.code === lang ? "font-semibold text-burgundy" : "text-burgundy"}`}
              >
                {l.label}
                {l.code === lang && <span aria-hidden>✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Google's translator attaches here; it is kept hidden because this switcher replaces its own menu. */}
      <div id="google_translate_element" className="hidden" aria-hidden />
    </div>
  );
}
