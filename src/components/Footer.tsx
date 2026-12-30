import Link from "next/link";
import { getShopCategories } from "@/lib/catalog";
import { fullAddress, legalNav, mainNav, site } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp";
import Logo from "./Logo";
import { ClockIcon, FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, StoreIcon, WhatsAppIcon, YoutubeIcon } from "./Icons";

export default async function Footer() {
  const categories = await getShopCategories();
  const socials = [
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon },
    { href: site.social.indiamart, label: "IndiaMART", Icon: StoreIcon },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-bone/25 bg-burgundy text-bone">

      <div className="container grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone/70">{site.shortDescription}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/30 text-bone/80 transition hover:border-marigold hover:text-marigold">
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-2">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-bone">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {mainNav.map((l) => (
              <li key={l.href}><Link href={l.href} className="text-bone/70 hover:text-marigold">{l.label}</Link></li>
            ))}
            <li className="notranslate flex gap-4" translate="no">
              <Link href="/mr" lang="mr" hrefLang="mr" className="text-bone/70 hover:text-marigold">मराठी</Link>
              <Link href="/hi" lang="hi" hrefLang="hi" className="text-bone/70 hover:text-marigold">हिंदी</Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-bone">Products</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/category/${c.slug}`} className="text-bone/70 hover:text-marigold">{c.name}</Link></li>
            ))}
            <li><Link href="/bulk-orders" className="text-bone/70 hover:text-marigold">Corporate &amp; Festive Gifting</Link></li>
          </ul>
          <h3 className="mt-8 font-sans text-sm font-semibold uppercase tracking-widest text-bone">Policies</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {legalNav.map((l) => (
              <li key={l.href}><Link href={l.href} className="text-bone/70 hover:text-marigold">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-bone">Visit / Contact</h3>
          <ul className="mt-4 space-y-4 text-sm text-bone/80">
            <li className="flex gap-3"><PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-bone/70" /><a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-marigold">{fullAddress}</a></li>
            <li className="flex gap-3"><WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-bone/70" /><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-marigold">{site.whatsappDisplay} (WhatsApp)</a></li>
            <li className="flex gap-3"><PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-bone/70" /><a href={`tel:${site.phoneE164}`} className="hover:text-marigold">{site.phoneDisplay}</a></li>
            <li className="flex gap-3"><MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-bone/70" /><a href={`mailto:${site.email}`} className="break-all hover:text-marigold">{site.email}</a></li>
            <li className="flex gap-3"><ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-bone/70" /><span>{site.hours.map((h) => `${h.days}: ${h.time}`).join(" · ")}</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-bone/15">
        <div className="container flex flex-col gap-2 py-6 text-xs text-bone/70 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName}. All rights reserved. GSTIN: {site.gstin}</p>
          <p>Wholesale supply · GST invoices on every order.</p>
        </div>
      </div>
    </footer>
  );
}
