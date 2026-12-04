import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";
import { stock } from "@/lib/images";
import { fullAddress, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us — Brass & Copper Wholesaler, Pune",
  description:
    "Tara Metals, Guruwar Peth, Pune: wholesale brass, copper & kansa utensils, idols, lamps and pooja items for retailers, gifting companies, temples and hotels.",
  path: "/about",
});

const values = [
  { title: "Honest metal", text: "We describe every item by its actual metal and finish, and we are happy to share weights before you order." },
  { title: "Fair, transparent pricing", text: "Rates follow the metal market. You get a clear quote per piece or per kg, with no hidden charges." },
  { title: "Relationships over transactions", text: "We want you back next season. Share your festival and wedding calendar early and we will plan stock around it." },
  { title: "Respect for the craft", text: "Handmade metalware carries the marks of the artisan. We source from experienced makers and pack every piece with care." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Tara Metals"
        title="A Pune metal shop that grew into a wholesale supplier"
        intro="From the old trading lanes of Guruwar Peth, Tara Metals supplies brass, copper and kansa products to businesses across Pune, Maharashtra and India."
        crumbs={[{ name: "About Us", path: "/about" }]}
      />

      <section className="section">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Our story</p>
            <h2 className="mt-3 text-3xl md:text-4xl">Rooted in Pune&apos;s utensil market</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-white/70">
              <p>
                Tara Metals is run by {site.owner} from {site.address.street}, in the heart of Pune&apos;s traditional
                utensil and metalware market. We work as a wholesale supplier to shops, gifting companies,
                temples, caterers and hotels, and we also welcome walk-in buyers at our shop.
              </p>
              <p>
                Our range covers everything a traditional Indian home and temple uses in metal: brass kadhais and handis,
                kansa thalis and katoris, copper bottles, glasses, lotas and kalash, brass idols, samais, diyas and
                complete pooja sets — along with storage jars and kitchen essentials.
              </p>
              <p>
                We keep ordering straightforward: clear specs, transparent pricing, and reliable pan-India dispatch
                directly from our store.
              </p>
            </div>
            {/* VERIFY with Tarakant: founding year, family history, team size — add them here once confirmed. */}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-3xl border border-gold/30">
              <SmartImage src={stock.artisan.src} fallback={stock.artisan.fallback} alt={stock.artisan.alt} sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-gold/30">
              <SmartImage src={stock.brassLamp.src} fallback={stock.brassLamp.fallback} alt={stock.brassLamp.alt} sizes="25vw" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-gold/30">
              <SmartImage src={stock.copperJugs.src} fallback={stock.copperJugs.fallback} alt={stock.copperJugs.alt} sizes="25vw" />
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-ink-900">
        <div className="container">
          <SectionHeading eyebrow="What we stand for" title="How we do business" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="card p-7">
                <h3 className="text-xl text-gold">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-white/65">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">What we supply</p>
            <h2 className="mt-3 text-3xl md:text-4xl">One supplier for the whole metal range</h2>
            <ul className="mt-8 space-y-3">
              {[
                "Brass, copper & kansa cookware — kadhai, handi, patila, lagan, tawa",
                "Tableware & drinkware — thalis, katoris, glasses, bottles, jugs, lotas",
                "Brass & bronze idols — Ganesha, Lakshmi, Krishna, Balaji, Hanuman, Nandi",
                "Pooja essentials — samai, diyas, kalash, pooja thalis, bells, panchpatra",
                "Kitchen storage — masala dabbas, ghee pots, glass jars",
                "Corporate & festive gift sets with engraving and gift boxes",
              ].map((t) => (
                <li key={t} className="flex gap-3 text-white/75"><CheckIcon className="mt-1 h-4 w-4 shrink-0 text-gold" /> {t}</li>
              ))}
            </ul>
            <Link href="/products" className="btn-outline mt-8">See the catalogue <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <div className="card self-start p-8">
            <h2 className="text-2xl">Business details</h2>
            <dl className="mt-6 space-y-4 text-sm">
              <div><dt className="text-white/45">Trade name</dt><dd className="mt-1 text-white/85">{site.legalName}</dd></div>
              <div><dt className="text-white/45">Address</dt><dd className="mt-1 text-white/85">{fullAddress}</dd></div>
              <div><dt className="text-white/45">GSTIN</dt><dd className="mt-1 text-white/85">{site.gstin}</dd></div>
              <div><dt className="text-white/45">Nature of business</dt><dd className="mt-1 text-white/85">Wholesale supplier &amp; trader</dd></div>
              <div><dt className="text-white/45">Contact</dt><dd className="mt-1 text-white/85">{site.phoneDisplay} · {site.email}</dd></div>
            </dl>
            <Link href="/products" className="btn-gold mt-8">Shop the Store <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
