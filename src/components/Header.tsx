"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mainNav, site } from "@/lib/site";
import { useCart } from "./CartProvider";
import Logo from "./Logo";
import { CartIcon, CloseIcon, MenuIcon, PhoneIcon } from "./Icons";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalQuantity, openCart } = useCart();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>

      {/* Top strip */}
      <div className="hidden border-b border-white/[0.06] bg-ink-900 text-[11px] uppercase tracking-[0.12em] text-white/40 md:block">
        <div className="container flex h-10 items-center justify-between">
          <p className="normal-case tracking-normal text-white/45">Guruwar Peth, Pune — wholesale &amp; retail</p>
          <div className="flex items-center gap-6">
            <span className="text-white/45">GST invoices · Pan-India dispatch</span>
            <a href={`tel:${site.phoneE164}`} className="flex items-center gap-1.5 normal-case tracking-normal text-white/60 hover:text-white">
              <PhoneIcon className="h-3.5 w-3.5" /> {site.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
          scrolled ? "border-white/[0.08] bg-ink/90 backdrop-blur-md" : "border-transparent bg-ink"
        }`}
      >
        <div className="container flex h-20 items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative py-2 text-[13px] uppercase tracking-[0.1em] transition ${
                      isActive(item.href) ? "text-white" : "text-white/60 hover:text-white"
                    } after:absolute after:-bottom-[1px] after:left-0 after:h-px after:bg-gold after:transition-all after:duration-300 ${
                      isActive(item.href) ? "after:w-full" : "after:w-0 hover:after:w-full"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart (${totalQuantity} items)`}
              className="btn-primary !px-5 !py-2.5"
            >
              <CartIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink/15 px-1.5 text-xs font-bold normal-case tracking-normal">
                {totalQuantity}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          hidden={!open}
          className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-ink px-6 pb-10 pt-6 lg:hidden"
        >
          <nav aria-label="Mobile">
            <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex min-h-[56px] items-center font-display text-2xl ${isActive(item.href) ? "text-gold" : "text-white"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 grid gap-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openCart();
              }}
              className="btn-primary w-full"
            >
              <CartIcon className="h-4 w-4" /> View Cart ({totalQuantity})
            </button>
            <a href={`tel:${site.phoneE164}`} className="btn-outline w-full">
              <PhoneIcon className="h-4 w-4" /> Call {site.phoneDisplay}
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
