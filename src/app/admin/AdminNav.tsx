"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "./client";

const tabs = [
  { href: "/admin", label: "Products", match: (p: string) => p === "/admin" || p.startsWith("/admin/products") },
  { href: "/admin/gallery", label: "Gallery", match: (p: string) => p.startsWith("/admin/gallery") },
  { href: "/admin/faqs", label: "FAQs", match: (p: string) => p.startsWith("/admin/faqs") },
  { href: "/admin/reviews", label: "Reviews", match: (p: string) => p.startsWith("/admin/reviews") },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await api("DELETE", "/api/admin/login");
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-fg/15 bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/tarakant-logo.svg" alt="TARA METAL" className="h-10 w-auto" />
        <div className="flex items-center gap-1 text-sm font-semibold">
          <a href="/" target="_blank" rel="noreferrer" className="rounded-lg px-3 py-2 text-burgundy hover:bg-burgundy/10">
            View website ↗
          </a>
          <button type="button" onClick={logout} className="rounded-lg px-3 py-2 text-fg/70 hover:bg-fg/10">
            Log out
          </button>
        </div>
      </div>
      <nav className="mx-auto flex max-w-3xl gap-0.5 overflow-x-auto px-2 [scrollbar-width:none] sm:gap-1 sm:px-5 [&::-webkit-scrollbar]:hidden" aria-label="Admin sections">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap border-b-[3px] px-3.5 py-3 text-base font-semibold transition sm:px-4 ${
                active ? "border-burgundy text-burgundy" : "border-transparent text-fg/65 hover:text-fg"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
