"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { api } from "./client";
import { BoxIcon, ExternalIcon, FolderIcon, BannerIcon, HelpIcon, ImageIcon, LogoutIcon, OrdersIcon, StarIcon } from "./AdminIcons";

const tabs = [
  { href: "/admin", label: "Products", hint: "What you sell", Icon: BoxIcon, match: (p: string) => p === "/admin" || p.startsWith("/admin/products") },
  { href: "/admin/categories", label: "Categories", hint: "Product groups", Icon: FolderIcon, match: (p: string) => p.startsWith("/admin/categories") },
  { href: "/admin/hero", label: "Home banner", hint: "Top photos on home page", Icon: BannerIcon, match: (p: string) => p.startsWith("/admin/hero") },
  { href: "/admin/photos", label: "Photos & headings", hint: "Photos and titles around the site", Icon: ImageIcon, match: (p: string) => p.startsWith("/admin/photos") },
  { href: "/admin/orders", label: "Orders", hint: "Customer orders", Icon: OrdersIcon, match: (p: string) => p.startsWith("/admin/orders") },
  { href: "/admin/gallery", label: "Gallery", hint: "Photos page", Icon: ImageIcon, match: (p: string) => p.startsWith("/admin/gallery") },
  { href: "/admin/faqs", label: "FAQs", hint: "Customer questions", Icon: HelpIcon, match: (p: string) => p.startsWith("/admin/faqs") },
  { href: "/admin/reviews", label: "Reviews", hint: "What customers say", Icon: StarIcon, match: (p: string) => p.startsWith("/admin/reviews") },
];

/** Sidebar on a computer, top bar and bottom tabs on a phone. */
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // The product form has its own save bar at the bottom, so the tab bar steps aside there.
  const editingProduct = pathname.startsWith("/admin/products");

  async function logout() {
    const res = await api("DELETE", "/api/admin/login");
    if (!res.ok) return toast.error(res.error, "login");
    toast.success("You're logged out", "login");
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      {/* Computer: sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-burgundy px-4 py-6 text-bone lg:flex">
        <Link href="/admin" className="mx-auto block rounded-2xl bg-bone px-4 py-2.5 shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/tarakant-logo.svg" alt="TARA METAL" className="h-11 w-auto" />
        </Link>
        <p className="mt-3 text-center text-xs uppercase tracking-[0.18em] text-bone/70">Website manager</p>

        <nav className="mt-8 space-y-1.5" aria-label="Admin sections">
          {tabs.map(({ href, label, hint, Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 transition ${active ? "bg-bone text-burgundy shadow" : "text-bone hover:bg-bone/10"}`}
              >
                <Icon className="h-6 w-6 shrink-0" />
                <span className="leading-tight">
                  <span className="block text-[15px] font-semibold">{label}</span>
                  <span className={`block text-xs ${active ? "text-burgundy/70" : "text-bone/70"}`}>{hint}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-1.5 border-t border-bone/15 pt-4">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-bone hover:bg-bone/10">
            <ExternalIcon className="h-5 w-5" /> View website
          </a>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-bone/80 hover:bg-bone/10">
            <LogoutIcon className="h-5 w-5" /> Log out
          </button>
        </div>
      </aside>

      {/* Phone: top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-burgundy/15 bg-bone/95 px-4 py-2.5 backdrop-blur lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/tarakant-logo.svg" alt="TARA METAL" className="h-9 w-auto" />
        <div className="flex items-center gap-1 text-sm font-semibold">
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-burgundy hover:bg-burgundy/10">
            View website <ExternalIcon className="h-4 w-4" />
          </a>
          <button type="button" onClick={logout} aria-label="Log out" className="rounded-lg p-2 text-burgundy/70 hover:bg-burgundy/10">
            <LogoutIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className={`lg:pl-64 ${editingProduct ? "pb-32" : "pb-28 lg:pb-10"}`}>
        <div className="px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10">{children}</div>
      </main>

      {/* Phone: bottom tabs */}
      {!editingProduct && (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-burgundy/15 bg-bone/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Admin sections">
          <ul className="mx-auto flex max-w-2xl overflow-x-auto">
            {tabs.map(({ href, label, Icon, match }) => {
              const active = match(pathname);
              return (
                <li key={href} className="min-w-[4.6rem] flex-1">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex flex-col items-center gap-0.5 whitespace-nowrap px-0.5 py-2.5 text-[11px] font-semibold sm:text-[12px] ${active ? "text-burgundy" : "text-burgundy/70"}`}
                  >
                    <span className={`flex h-8 w-11 items-center justify-center rounded-full transition ${active ? "bg-burgundy/12" : ""}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
