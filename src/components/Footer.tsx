import Link from "next/link";
import categories from "@/data/categories.json";
import { fullAddress, legalNav, mainNav, site } from "@/lib/site";
import Logo from "./Logo";
import { ArrowRightIcon, ClockIcon, FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, StoreIcon, YoutubeIcon } from "./Icons";

export default function Footer() {
  const socials = [
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon },
    { href: site.social.indiamart, label: "IndiaMART", Icon: StoreIcon },
  ].filter((s) => s.href);

  return (
    <footer className="relative border-t border-white/[0.06] bg-ink-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />

      {/* CTA band — editorial paper panel for contrast */}
      <div className="panel-paper">
        <div className="container flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-paper-ink/50">Shop the full range</p>
            <h2 className="mt-2 text-2xl text-paper-ink md:text-3xl">Explore our brass, copper &amp; kansa collection</h2>
            <p className="mt-2 max-w-md text-paper-ink/65">Order cookware, tableware, idols and pooja essentials online with secure checkout and pan-India dispatch.</p>
          </div>
          <Link href="/products" className="btn border border-paper-ink bg-paper-ink text-paper shrink-0 hover:bg-transparent hover:text-paper-ink">
            Shop Catalogue <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="container grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo id="ftr" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">{site.shortDescription}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-500 text-white/70 transition hover:border-white/40 hover:text-white">
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-2">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-white/80">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {mainNav.map((l) => (
              <li key={l.href}><Link href={l.href} className="text-white/65 hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-white/80">Products</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/products?category=${c.slug}`} className="text-white/65 hover:text-white">{c.name}</Link></li>
            ))}
            <li><Link href="/bulk-orders" className="text-white/65 hover:text-white">Corporate &amp; Festive Gifting</Link></li>
          </ul>
          <h3 className="mt-8 font-sans text-sm font-semibold uppercase tracking-widest text-white/80">Policies</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {legalNav.map((l) => (
              <li key={l.href}><Link href={l.href} className="text-white/65 hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-white/80">Visit / Contact</h3>
          <ul className="mt-4 space-y-4 text-sm text-white/70">
            <li className="flex gap-3"><PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/40" /><a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">{fullAddress}</a></li>
            <li className="flex gap-3"><PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/40" /><a href={`tel:${site.phoneE164}`} className="hover:text-white">{site.phoneDisplay}</a></li>
            <li className="flex gap-3"><MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/40" /><a href={`mailto:${site.email}`} className="break-all hover:text-white">{site.email}</a></li>
            <li className="flex gap-3"><ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/40" /><span>{site.hours.map((h) => `${h.days}: ${h.time}`).join(" · ")}</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="container flex flex-col gap-2 py-6 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName}. All rights reserved. GSTIN: {site.gstin}</p>
          <p>Headless storefront powered by Shopify Checkout · GST invoices available.</p>
        </div>
      </div>
    </footer>
  );
}
