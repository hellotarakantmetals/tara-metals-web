import Link from "next/link";
import type { Metadata } from "next";
import SmartImage from "@/components/SmartImage";
import { Endless } from "@/components/ui/endless";
import ShopTabs from "@/components/home/ShopTabs";
import { BrandStatement, CategoryTiles, Journal, LegacyStats, Reviews, SectionTitle, Spotlight, TrustBadges } from "@/components/home/HomeSections";
import { ArrowRightIcon, CartIcon, CheckIcon, PinIcon } from "@/components/Icons";
import { getProducts, getShopCategories } from "@/lib/catalog";
import { PLACEHOLDER } from "@/lib/site-photo-slots";
import { corridorPhotos, metalsGuidePhoto } from "@/lib/real-photos";
import { fullAddress, site } from "@/lib/site";
import { homeLanguages, pageMetadata } from "@/lib/seo";
import { brandTerms, englishTerms, hindiTerms, marathiTerms } from "@/data/search-terms";
import { getFaqs, getHeroPhotos, getReviews, getSitePhotos, getSiteTexts } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "TARA METAL (Tarakant) Pune | Wholesale Brass, Copper & Kansa",
  absolute: true,
  description:
    "Tarakant (TARA METAL), Guruwar Peth, Pune: wholesale brass, copper & bronze (kansa) utensils, samai, diyas, idols and pooja items. Get a quote on WhatsApp.",
  path: "/",
  languages: homeLanguages,
  keywords: [...brandTerms, ...englishTerms, ...marathiTerms, ...hindiTerms],
});

const buyers = [
  "Distributors & wholesalers",
  "Corporate gifting companies",
  "Temples & trusts",
  "Hotels, restaurants & caterers",
  "Wedding & event planners",
  "Interior designers & décor stores",
  "Utensil & gift retailers",
  "Pooja samagri shops",
];

const steps = [
  { n: "01", title: "Browse & shortlist", text: "Explore brass, copper and kansa utensils, cookware, murtis and pooja items, and note the sizes and quantities you need." },
  { n: "02", title: "Get a quote on WhatsApp", text: "Tap Get a Quote on any product. Your enquiry opens in WhatsApp with the product details filled in." },
  { n: "03", title: "Confirm your order", text: "We reply with wholesale price, MOQ and dispatch time. Confirm by bank transfer or UPI, with a GST invoice." },
  { n: "04", title: "Packed & dispatched", text: "Every piece is inspected, cushioned for transit and dispatched across India from our Pune warehouse." },
];

export default async function HomePage() {
  // Only categories that have products are shown, each with a photo of one of its products.
  const [allCategories, allProducts, faqs, reviews, uploadedHero, sitePhotos, t] = await Promise.all([
    getShopCategories(),
    getProducts(),
    getFaqs(),
    getReviews(),
    getHeroPhotos(),
    getSitePhotos(),
    getSiteTexts(),
  ]);
  // Photos the owner uploaded at /admin/hero replace the built-in ones. The banner needs a few
  // photos to look full, so a short list is repeated.
  const heroItems = uploadedHero?.length
    ? Array.from({ length: Math.max(uploadedHero.length, 8) }, (_, i) => uploadedHero[i % uploadedHero.length])
    : corridorPhotos;
  // The home page shows buyers questions about metals and utensils; any that were removed are filled from the rest.
  const homeQuestions = [
    "Which is better for daily use: brass, copper or kansa?",
    "What is the difference between brass and bronze?",
    "Which items are good for someone buying their first brass or copper utensil?",
    "How can I check that an item is made of the metal stated?",
    "Can brass or bronze utensils contain lead?",
  ];
  const picked = homeQuestions.map((q) => faqs.find((f) => f.q === q)).filter((f): f is (typeof faqs)[number] => Boolean(f));
  const homeFaqs = [...picked, ...faqs.filter((f) => !picked.includes(f))].slice(0, 5);
  const productsBySlug = new Map(allProducts.map((p) => [p.slug, p]));
  // Products with real photography lead each tab; the rest still use drawings.
  const withPhotosFirst = (list: typeof allProducts) => [...list].sort((a, b) => Number(!!b.photo) - Number(!!a.photo));
  const shopTabs = [
    // "All" comes first and is what visitors see by default.
    {
      slug: "all",
      name: "All",
      photo: (allProducts.find((p) => p.photo?.startsWith("/images/real")) ?? allProducts.find((p) => p.photo))?.photo,
      image: "/images/gallery/showroom.svg",
      products: withPhotosFirst(allProducts),
    },
    ...allCategories.map((c) => ({
      slug: c.slug,
      name: c.name,
      photo: c.photo,
      image: c.image,
      products: withPhotosFirst(allProducts.filter((p) => p.category === c.slug)),
    })),
  ];

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section className="relative h-[70vh] min-h-[500px] max-h-[760px] w-full overflow-hidden border-b border-bone/15 bg-burgundy text-bone">
        <Endless items={heroItems}>
          <div className="container absolute bottom-5 sm:bottom-10 flex flex-col items-center text-center">
            <h1 className="w-full text-3xl xs:text-4xl leading-[1.15] tracking-tight sm:max-w-2xl sm:text-5xl lg:max-w-3xl lg:text-6xl">
              {/* A thin dark outline plus shadow keeps the heading readable over any photo. */}
              <span className="font-semibold text-bone [-webkit-text-stroke:0.75px_rgba(0,0,0,0.55)] [paint-order:stroke_fill] [text-shadow:0_2px_4px_rgba(0,0,0,0.8),0_0_14px_rgba(0,0,0,0.6)]">
                {t["hero-heading"]}
              </span>
            </h1>
            <div className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-4">
              <Link href="/about" className="btn-bone text-sm font-bold">
                Know More <ArrowRightIcon className="h-4 w-4 sm:h-5 sm:w-5 ml-4 animate-right-left" />
              </Link>
              <Link href="/products" className="btn-marigold text-sm font-bold">
                <CartIcon className="h-4 w-4 sm:h-5 sm:w-5 animate-bounce" /> Order Now
              </Link>
            </div>
          </div>
        </Endless>
      </section>

      {/* ───────── SHOP BY CATEGORY (tabs) ───────── */}
      <section className="py-16 md:py-20">
        <div className="container">
          <SectionTitle title={t["shop-heading"]} subtitle={t["shop-subheading"]} />
          <ShopTabs tabs={shopTabs} />
        </div>
      </section>
      {/* ───────── LEGACY STATS ───────── */}
      <LegacyStats photos={sitePhotos} texts={t} />
      <BrandStatement />
      <TrustBadges />
      {/* <CategoryTiles categories={allCategories} texts={t} /> */}
      {/* <Spotlight photos={sitePhotos} texts={t} /> */}
      {/* <Journal photos={sitePhotos} texts={t} /> */}
      <Reviews reviews={reviews} products={productsBySlug} texts={t} />

      {/* ───────── METALS GUIDE — editorial burgundy panel ───────── */}
      <section className="relative border-y border-bone/20 bg-burgundy text-bone overflow-hidden" aria-labelledby="metals-heading">
        <div className="container grid items-center gap-14 py-20 md:py-28 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden">
            {/* The photo has a caption printed near the top; anchoring the crop low keeps it out of frame. */}
            <SmartImage src={sitePhotos["metals-guide"] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt={metalsGuidePhoto.alt} sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-[50%_75%]" />
          </div>
          <div>
            <SectionTitle title={t["metals-heading"]} subtitle="The traditional Indian kitchen wisdom, choose the right metal for cooking, dining, and rituals." bg="dark" />
            <dl className="mt-9 space-y-6">
              {[
                ["Brass (pital)", "Copper + zinc alloy. Kadhai, handi, patila, lamps and idols. Cooking vessels are supplied with kalai (tin lining)."],
                ["Kansa (bronze / bell metal)", "Copper + tin alloy. Thalis, katoris, glasses and kadhais. Generally used without kalai."],
                ["Copper (tamba)", "Pure copper. Bottles, glasses, jugs, lotas and kalash for water and pooja."],
              ].map(([t, d]) => (
                <div key={t} className="border-l border-bone/50 pl-5">
                  <dt className="font-display text-lg text-bone">{t}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-bone/80">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ───────── WHO WE SUPPLY + HOW IT WORKS ───────── */}
      <section className="section border-t border-burgundy/15" aria-labelledby="buyers-heading">
        <div className="container grid gap-16 lg:grid-cols-2">
          <div>
            <h2 id="buyers-heading" className="text-[2.1rem] leading-tight md:text-[2.6rem]">{t["buyers-heading"]}</h2>
            <ul className="mt-9 grid gap-3 sm:grid-cols-2">
              {buyers.map((b) => (
                <li key={b} className="flex items-center gap-3 rounded-xl border border-burgundy/15 bg-bone px-4 py-3 text-sm text-burgundy/80">
                  <CheckIcon className="h-4 w-4 shrink-0 text-burgundy" /> {b}
                </li>
              ))}
            </ul>
            <Link href="/bulk-orders" className="btn-outline mt-9">Bulk &amp; gifting orders <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <div>
            <h2 className="text-[2.1rem] leading-tight md:text-[2.6rem]">{t["steps-heading"]}</h2>
            <ol className="mt-9 space-y-7">
              {steps.map((s) => (
                <li key={s.n} className="flex gap-6 border-t border-burgundy/15 pt-6 first:border-t-0 first:pt-0">
                  <span className="num shrink-0">{s.n}</span>
                  <div>
                    <h3 className="text-lg">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-burgundy/70">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────── FAQ + VISIT ───────── */}
      <section className="section border-t border-burgundy/15" aria-labelledby="faq-heading">
        <div className="container grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="faq-heading" className="text-[2.1rem] leading-tight md:text-[2.6rem]">{t["faq-heading"]}</h2>
            <div className="mt-10 divide-y divide-burgundy/15 border-y border-burgundy/15">
              {homeFaqs.map((f) => (
                <details key={f.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg text-burgundy marker:hidden">
                    {f.q}
                    <span className="mt-1 text-burgundy transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-burgundy/70">{f.a}</p>
                </details>
              ))}
            </div>
            <Link href="/faqs" className="btn-link mt-6">All FAQs <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <aside className="card self-start p-8 lg:col-span-5">
            <div className="flex items-center gap-3">
              <PinIcon className="h-6 w-6 text-burgundy animate-bounce" />
              <h2 className="text-2xl font-semibold">Visit Our Shop</h2>
            </div>
            <p className="mt-3 text-burgundy/70">{fullAddress}</p>
            <p className="mt-2 text-sm text-burgundy/70">{site.hours.map((h) => `${h.days}: ${h.time}`).join(" · ")}</p>
            {site.mapsEmbedSrc && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-burgundy/15">
                <iframe
                  src={site.mapsEmbedSrc}
                  title={`Map — ${site.name}, ${site.address.street}, Pune`}
                  className="h-64 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Get Directions</a>
              <Link href="/contact" className="btn-marigold">Contact Us</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
