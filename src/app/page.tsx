import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { ImageStreamHero } from "@/components/ui/image-stream-hero";
import { ArrowRightIcon, BoxIcon, CheckIcon, GiftIcon, PinIcon, ShieldIcon, SparkIcon, TagIcon, TruckIcon } from "@/components/Icons";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { heroPhotos, metalsGuidePhoto } from "@/lib/real-photos";
import { fullAddress, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import faqs from "@/data/faqs.json";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Tara Metals Pune | Brass, Copper & Kansa Utensils Store",
  absolute: true,
  description:
    "Shop brass, copper & kansa cookware, kansa thalis, copper bottles, brass idols, samai and pooja items online from Tara Metals, Guruwar Peth, Pune.",
  path: "/",
  keywords: ["brass utensils Pune", "copper utensils online Pune", "kansa thali set", "brass idols Pune", "pooja items online", "Guruwar Peth brass shop"],
});

const reasons = [
  { Icon: TagIcon, title: "Transparent pricing", text: "Clear pricing across sizes and capacities with direct online ordering and no hidden mark-ups." },
  { Icon: ShieldIcon, title: "Metal as described", text: "Brass, copper and kansa clearly specified on every item, crafted in authentic heavy-gauge metal." },
  { Icon: BoxIcon, title: "One-stop range", text: "Cookware, tableware, drinkware, idols and pooja items from a single trusted Pune metal house." },
  { Icon: GiftIcon, title: "Custom & gifting", text: "Festive hampers, corporate gift sets, and curated brass and kansa collections ready for any occasion." },
  { Icon: TruckIcon, title: "Pan-India dispatch", text: "Careful protective packing and insured transport across India, plus local Pune delivery." },
  { Icon: SparkIcon, title: "Seamless Shopify checkout", text: "Add items to your cart and complete payment securely with instant order confirmation." },
];

const buyers = [
  "Home kitchens & collectors",
  "Corporate gifting companies",
  "Temples & trusts",
  "Hotels, restaurants & caterers",
  "Wedding & event planners",
  "Interior designers & décor stores",
  "Utensil & gift retailers",
  "Pooja samagri shops",
];

const steps = [
  { n: "01", title: "Browse & select size", text: "Explore cookware, tableware, idols and pooja essentials, and pick the capacity or finish you need." },
  { n: "02", title: "Add to cart", text: "Build your order in the slide-out cart drawer with live INR pricing and quantity controls." },
  { n: "03", title: "Secure Shopify checkout", text: "Complete your shipping address and payment securely via Shopify Checkout with GST invoice support." },
  { n: "04", title: "Packed & dispatched", text: "Every piece is inspected, cushioned for transit and dispatched across India from our Pune warehouse." },
];

export default async function HomePage() {
  const [allCategories, featured] = await Promise.all([getCategories(), getFeaturedProducts(8)]);
  const homeFaqs = faqs.slice(0, 5);

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden border-b border-white/[0.06] bg-ink-800">
        <ImageStreamHero
          images={heroPhotos}
          className="h-[60vh] min-h-[420px] w-full sm:h-[68vh] lg:h-[78vh]"
          path={{ cardWidth: 24, cardHeight: 30, exitHeight: 70, railExit: 50 }}
        >
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <h1 className="max-w-xl text-xl leading-[1.2] tracking-tight sm:text-2xl lg:text-[1.75rem]">
              <span className="text-gold">Brass, copper &amp; kansa</span>
              <br /> crafted for timeless Indian kitchens &amp; homes
            </h1>
            <div className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-4">
              <Link href="/products" className="btn-primary">
                Shop Collection <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/bulk-orders" className="btn-outline">
                Bulk &amp; Gifting
              </Link>
            </div>
          </div>
        </ImageStreamHero>
      </section>

      {/* ───────── CATEGORIES ───────── */}
      <section className="section border-t border-white/[0.06]">
        <div className="container">
          <SectionHeading eyebrow="Our Range" title="Four categories, one trusted store" intro="From everyday kadhais to temple samais — choose a category to explore products and order online." />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {allCategories.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="card group overflow-hidden">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SmartImage src={c.photo} fallback={c.image} alt={c.name} className="object-cover transition duration-700 group-hover:scale-105" sizes="(max-width: 640px) 100vw, 25vw" />
                </div>
                <div className="p-6">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-gold/70">{c.metals}</p>
                  <h3 className="mt-2 text-xl">{c.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{c.blurb}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm text-gold">View range <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── FEATURED ───────── */}
      <section className="section border-t border-white/[0.06] bg-ink-900" aria-labelledby="featured-heading">
        <div className="container">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Bestsellers</p>
              <h2 id="featured-heading" className="mt-5 text-[2.1rem] leading-tight md:text-[2.6rem]">Featured brass, copper &amp; kansa</h2>
            </div>
            <Link href="/products" className="btn-outline shrink-0">All products <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => <ProductCard key={p.slug} product={p} priority={i < 2} />)}
          </div>
        </div>
      </section>

      {/* ───────── WHY US ───────── */}
      <section className="section border-t border-white/[0.06]">
        <div className="container">
          <SectionHeading eyebrow="Why Tara Metals" title="Built for quality, heritage & trust" />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ Icon, title, text }) => (
              <div key={title} className="bg-ink-700/80 p-8 transition duration-300 hover:bg-ink-700">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 text-gold"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-6 text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── METALS GUIDE — editorial paper panel ───────── */}
      <section className="panel-paper relative overflow-hidden" aria-labelledby="metals-heading">
        <div className="container grid items-center gap-14 py-20 md:py-28 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem]">
            <SmartImage src={metalsGuidePhoto.src} fallback={metalsGuidePhoto.src} alt={metalsGuidePhoto.alt} sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-paper-ink/50 before:h-px before:w-6 before:bg-paper-ink/40">A quick metals guide</p>
            <h2 id="metals-heading" className="mt-5 text-[2.1rem] leading-tight text-paper-ink md:text-[2.6rem]">Cook in brass. Eat in kansa. Drink from copper.</h2>
            <p className="mt-5 text-paper-ink/65">The traditional Indian kitchen wisdom — choose the right metal for cooking, dining, and rituals.</p>
            <dl className="mt-9 space-y-6">
              {[
                ["Brass (pital)", "Copper + zinc alloy. Kadhai, handi, patila, lamps and idols. Cooking vessels are supplied with kalai (tin lining)."],
                ["Kansa (bronze / bell metal)", "Copper + tin alloy. Thalis, katoris, glasses and kadhais. Generally used without kalai."],
                ["Copper (tamba)", "Pure copper. Bottles, glasses, jugs, lotas and kalash for water and pooja."],
              ].map(([t, d]) => (
                <div key={t} className="border-l border-paper-ink/25 pl-5">
                  <dt className="font-display text-lg text-paper-ink">{t}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-paper-ink/60">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ───────── WHO WE SUPPLY + HOW IT WORKS ───────── */}
      <section className="section border-t border-white/[0.06]" aria-labelledby="buyers-heading">
        <div className="container grid gap-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Who shops with us</p>
            <h2 id="buyers-heading" className="mt-5 text-[2.1rem] leading-tight md:text-[2.6rem]">Crafted for homes, temples &amp; businesses</h2>
            <ul className="mt-9 grid gap-3 sm:grid-cols-2">
              {buyers.map((b) => (
                <li key={b} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-ink-700/50 px-4 py-3 text-sm text-white/75">
                  <CheckIcon className="h-4 w-4 shrink-0 text-gold" /> {b}
                </li>
              ))}
            </ul>
            <Link href="/bulk-orders" className="btn-outline mt-9">Bulk &amp; gifting orders <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <div>
            <p className="eyebrow">How ordering works</p>
            <h2 className="mt-5 text-[2.1rem] leading-tight md:text-[2.6rem]">From our store to your doorstep</h2>
            <ol className="mt-9 space-y-7">
              {steps.map((s) => (
                <li key={s.n} className="flex gap-6 border-t border-white/[0.07] pt-6 first:border-t-0 first:pt-0">
                  <span className="num shrink-0">{s.n}</span>
                  <div>
                    <h3 className="text-lg">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/55">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────── FAQ + VISIT ───────── */}
      <section className="section border-t border-white/[0.06] bg-ink-900" aria-labelledby="faq-heading">
        <div className="container grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Quick answers</p>
            <h2 id="faq-heading" className="mt-5 text-[2.1rem] leading-tight md:text-[2.6rem]">Common questions</h2>
            <div className="mt-10 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {homeFaqs.map((f) => (
                <details key={f.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg text-white marker:hidden">
                    {f.q}
                    <span className="mt-1 text-gold transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{f.a}</p>
                </details>
              ))}
            </div>
            <Link href="/faqs" className="btn-link mt-6">All FAQs <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <aside className="card self-start p-8 lg:col-span-5">
            <PinIcon className="h-6 w-6 text-gold" />
            <h2 className="mt-5 text-2xl">Visit our shop</h2>
            <p className="mt-3 text-white/65">{fullAddress}</p>
            <p className="mt-2 text-sm text-white/45">{site.hours.map((h) => `${h.days}: ${h.time}`).join(" · ")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Get Directions</a>
              <Link href="/contact" className="btn-outline">Contact Us</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
