"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mainNav, site } from "@/lib/site";
import EnquireButton from "./EnquireButton";
import Logo from "./Logo";
import { CloseIcon, MenuIcon, PhoneIcon } from "./Icons";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-cta focus:px-4 focus:py-2 focus:text-cta-fg">
        Skip to content
      </a>

      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
          scrolled ? "border-accent/20 bg-canvas/90 backdrop-blur-md" : "border-transparent bg-canvas"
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

          <div className="flex items-center gap-3">
            <EnquireButton className="whitespace-nowrap !px-4 !py-2.5 max-sm:!text-xs max-sm:!tracking-[0.06em] max-sm:[&>svg]:hidden sm:!px-5" />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-fg/15 text-fg lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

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
          <EnquireButton label="Get a Quote on WhatsApp" className="w-full" />
          <a href={`tel:${site.phoneE164}`} className="btn-outline w-full">
            <PhoneIcon className="h-4 w-4" /> Call {site.phoneDisplay}
          </a>
        </div>
      </div>
    </>
  );
}
