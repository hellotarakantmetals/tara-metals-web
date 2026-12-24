"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCart } from "@/lib/cart";
import { mainNav } from "@/lib/site";
import { CART_ADDED_EVENT } from "./AddToCartButton";
import EnquireButton from "./EnquireButton";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";
import { CartIcon, CheckIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from "./Icons";

const iconBtn = "relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-fg/15 text-fg transition hover:border-fg/40 min-[360px]:h-10 min-[360px]:w-10 sm:h-11 sm:w-11";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const items = useCart();
  const [added, setAdded] = useState("");
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    if (!q) return searchRef.current?.focus();
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(q)}`);
  };

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  // "Added to cart" note under the cart icon for a few seconds.
  useEffect(() => {
    let timer: number | undefined;
    const onAdded = (e: Event) => {
      setAdded((e as CustomEvent<{ name: string }>).detail?.name ?? "Product");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAdded(""), 3500);
    };
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, onAdded);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);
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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-cta focus:px-4 focus:py-2 focus:text-cta-fg">
        Skip to content
      </a>

      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
          scrolled ? "border-accent/20 bg-canvas/90 backdrop-blur-md" : "border-transparent bg-canvas"
        }`}
      >
        <div className="container flex h-20 items-center justify-between gap-2 min-[360px]:gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative py-2 text-[13px] uppercase tracking-[0.1em] transition ${
                      isActive(item.href) ? "text-fg" : "text-fg/70 hover:text-fg"
                    } after:absolute after:-bottom-[1px] after:left-0 after:h-px after:bg-accent after:transition-all after:duration-300 ${
                      isActive(item.href) ? "after:w-full" : "after:w-0 hover:after:w-full"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="relative flex items-center gap-1 sm:gap-3">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setOpen(false);
              }}
              className={iconBtn}
              aria-expanded={searchOpen}
              aria-controls="site-search"
              aria-label={searchOpen ? "Close search" : "Search products"}
            >
              {searchOpen ? <CloseIcon className="h-5 w-5" /> : <SearchIcon className="h-5 w-5" />}
            </button>
            <Link href="/account" className={`${iconBtn} max-sm:hidden`} aria-label="My account and orders">
              <UserIcon className="h-5 w-5" />
            </Link>
            <Link href="/cart" className={iconBtn} aria-label={`Cart, ${items.length} ${items.length === 1 ? "item" : "items"}`}>
              <CartIcon className="h-5 w-5" />
              {items.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cta px-1 text-[11px] font-bold text-cta-fg">
                  {items.length > 99 ? "99+" : items.length}
                </span>
              )}
            </Link>
            {added && (
              <div role="status" className="absolute right-0 top-full z-50 mt-3 w-72 rounded-xl border border-fg/15 bg-canvas p-4 text-sm shadow-lift">
                <p className="flex items-start gap-2 text-fg">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>
                    <b className="font-semibold">Added to cart:</b> {added}
                  </span>
                </p>
                <Link href="/cart" className="btn-primary mt-3 w-full !py-2.5">
                  View cart
                </Link>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen((v) => !v);
                setSearchOpen(false);
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-fg/15 text-fg min-[360px]:h-10 min-[360px]:w-10 sm:h-11 sm:w-11 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div id="site-search" className="border-t border-fg/10 bg-canvas">
            <form role="search" onSubmit={submitSearch} className="container flex items-center gap-2 py-3">
              <label htmlFor="site-search-input" className="sr-only">
                Search products
              </label>
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-fg/45" />
                <input
                  id="site-search-input"
                  ref={searchRef}
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
                  placeholder="Search products"
                  className="h-12 w-full rounded-full border border-fg/20 bg-white pl-11 pr-4 text-base text-fg outline-none transition placeholder:text-fg/45 focus:border-accent"
                />
              </div>
              <button type="submit" className="btn-primary h-12 shrink-0 !px-5 !py-0">
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile menu. Must stay outside <header>: the header's backdrop-blur (on when scrolled) becomes the
          containing block for fixed descendants, which would squash this menu to the header's height. */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[81px] z-40 overflow-y-auto bg-canvas px-6 pb-10 pt-6 lg:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="divide-y divide-fg/[0.14] border-y border-fg/[0.14]">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[56px] items-center font-display text-2xl ${isActive(item.href) ? "text-accent" : "text-fg"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 grid gap-3">
          <Link href="/account" onClick={() => setOpen(false)} className="btn-outline w-full">
            <UserIcon className="h-4 w-4" /> My account &amp; orders
          </Link>
          <EnquireButton label="Get a Quote" className="w-full" />
        </div>
      </div>
    </>
  );
}
