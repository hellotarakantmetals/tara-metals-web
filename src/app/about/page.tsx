import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";
import { fullAddress, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { getSitePhotos } from "@/lib/content";
import { brandTerms } from "@/data/search-terms";
import { PLACEHOLDER } from "@/lib/site-photo-slots";

export const metadata: Metadata = pageMetadata({
  title: "About Us — Brass & Copper Wholesaler, Pune",
  description:
    "TARA METAL (Tarakant), Guruwar Peth, Pune: wholesale brass, copper & kansa utensils, idols, lamps and pooja items for shops, temples, gifting and hotels.",
  path: "/about",
  keywords: [...brandTerms, "brass and copper wholesaler Pune", "brass utensils manufacturers in Pune", "copper utensils manufacturers in Pune"],
});

const values = [
  { title: "Honest metal", text: "We describe every item by its actual metal and finish, and we are happy to share weights before you order." },
  { title: "Fair, transparent pricing", text: "Rates follow the metal market. You get a clear quote per piece or per kg, with no hidden charges." },
  { title: "Relationships over transactions", text: "We want you back next season. Share your festival and wedding calendar early and we will plan stock around it." },
  { title: "Respect for the craft", text: "Handmade metalware carries the marks of the artisan. We source from experienced makers and pack every piece with care." },
];

const legacy = [
  { value: "2000", label: "Year we started", text: "Trading in copper, brass and bronze metalware from Guruwar Peth, Pune." },
  { value: "25+", label: "Years in the trade", text: "More than two decades of buying, making and supplying metalware." },
  { value: "1000+", label: "Clients served", text: "Shops, temples, caterers, hotels and gifting companies." },
];

const roles = [
  { title: "Manufacturer", text: "We work with professional artisans to make brass, copper and bronze pieces, and can add engraving or your logo on larger orders." },
  { title: "Supplier", text: "We supply ready stock from Pune in bulk to retailers, distributors and institutions, with GST invoices and pan-India dispatch." },
  { title: "Trader", text: "We also trade metalware from trusted makers, so you can buy cookware, tableware, idols and pooja items from one place." },
];

const craft = [
  { title: "The right metal", text: "Brass is copper and zinc, bronze and kansa are copper and tin, and copper is used pure. Each suits a different job, from cooking to serving to pooja." },
  { title: "Shaped by hand", text: "Artisans shape and hammer the metal. Hand-hammered pieces keep small marks that show they were made by hand." },
  { title: "Kalai for cooking", text: "Brass and copper cooking vessels are lined with food-safe tin (kalai) on the inside, as is traditional, and can be re-lined after long use." },
  { title: "Finished with care", text: "Pieces are polished, finished and, if you ask, engraved with a name or logo. Every item is checked and cushioned for transit." },
];

const buyers = [
  "Retailers and utensil shops",
  "Distributors and wholesalers",
  "Temples and trusts",
  "Hotels, restaurants and caterers",
  "Corporate gifting companies",
  "Wedding and event planners",
];

export default async function AboutPage() {
  const photos = await getSitePhotos();
  return (
    <>
      <PageHero
        title="A Pune metal shop that grew into a wholesale supplier"
        intro="From the old trading lanes of Guruwar Peth, TARA METAL supplies brass, copper and kansa products to businesses across Pune, Maharashtra and India."
        crumbs={[{ name: "About Us", path: "/about" }]}
      />

      <section className="section">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl md:text-4xl">Rooted in Pune&apos;s utensil market</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-fg/80">
              <p>
                TARA METAL, also known as Tarakant or Tara Metals, has been trading in metalware since 2000. It is run by {site.owner} from {site.address.street},
                in the heart of Pune&apos;s traditional utensil and metalware market. We work as a manufacturer, supplier and
                trader for shops, gifting companies, temples, caterers and hotels, and we also welcome walk-in buyers at our shop.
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
            {/* VERIFY with Tarakant: who founded the business and whether it is family-run across generations. Add that story here once confirmed. */}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 aspect-[16/10] overflow-hidden border border-accent/30">
              {/* The photo has the logo in its top-right corner; anchoring the crop left keeps it out of frame. */}
              <SmartImage src={photos["about-1"] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt="Brass cow and calf idols in three sizes, lit by diyas" sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-left" />
            </div>
            <div className="relative aspect-square overflow-hidden border border-accent/30">
              <SmartImage src={photos["about-2"] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt="Antique-finish copper vase with a hand-engraved floral band" sizes="25vw" />
            </div>
            <div className="relative aspect-square overflow-hidden border border-accent/30">
              <SmartImage src={photos["about-3"] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt="Hammered copper drinking glasses with brass bases" sizes="25vw" />
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-canvas-alt" aria-labelledby="legacy-heading">
        <div className="container">
          <SectionHeading
            title="Our legacy"
            intro="A legacy is what a business has built and carried forward. Ours is more than 25 years of trade in copper, brass and bronze, and the clients who have trusted us with their orders."
          />
          <dl className="mx-auto mt-12 grid max-w-4xl gap-8 text-center sm:grid-cols-3">
            {legacy.map((l) => (
              <div key={l.label} className="border-accent/30 sm:border-l sm:first:border-l-0">
                <dt className="font-display text-[3rem] font-medium leading-none text-heading md:text-[3.5rem]">{l.value}</dt>
                <dd className="mt-3 font-display text-xl text-heading">{l.label}</dd>
                <dd className="mx-auto mt-2 max-w-[15rem] text-sm leading-relaxed text-fg/65">{l.text}</dd>
              </div>
            ))}
          </dl>
          <div className="relative mx-auto mt-12 aspect-square w-56 overflow-hidden rounded-full sm:w-64 md:w-72">
            <SmartImage
              src={photos.dish ?? "/images/site/metals-dish.png"}
              fallback={PLACEHOLDER}
              alt="Plate in three metals: copper top half, brass and bronze quarters below"
              sizes="(max-width: 768px) 256px, 288px"
              className="scale-[1.31] object-cover"
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading title="Manufacturer, Supplier & Trader" intro="Three ways we work, so you can buy the way that suits your business." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {roles.map((r) => (
              <div key={r.title} className="card p-7">
                <h3 className="text-2xl text-accent">{r.title}</h3>
                <p className="mt-3 leading-relaxed text-fg/70">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-canvas-alt">
        <div className="container">
          <SectionHeading title="How a piece is made" intro="Metalware is a craft. This is what goes into the pieces we supply." />
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {craft.map((c, i) => (
              <li key={c.title} className="card p-7">
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl text-accent">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fg/70">{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading title="Who we work with" />
          <ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2">
            {buyers.map((b) => (
              <li key={b} className="flex items-center gap-3 rounded-xl border border-fg/[0.14] bg-surface/50 px-4 py-3 text-fg/80">
                <CheckIcon className="h-4 w-4 shrink-0 text-accent" /> {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-canvas-alt">
        <div className="container">
          <SectionHeading title="How we do business" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="card p-7">
                <h3 className="text-xl text-accent">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-fg/70">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl md:text-4xl">One supplier for the whole metal range</h2>
            <ul className="mt-8 space-y-3">
              {[
                "Brass, copper & kansa cookware — kadhai, handi, patila, lagan, tawa",
                "Tableware & drinkware — thalis, katoris, glasses, bottles, jugs, lotas",
                "Brass & bronze idols — Ganesha, Lakshmi, Krishna, Balaji, Hanuman, Nandi",
                "Pooja essentials — samai, diyas, kalash, pooja thalis, bells, panchpatra",
                "Kitchen storage — masala dabbas, ghee pots, glass jars",
                "Corporate & festive gift sets with engraving and gift boxes",
              ].map((t) => (
                <li key={t} className="flex gap-3 text-fg/80"><CheckIcon className="mt-1 h-4 w-4 shrink-0 text-accent" /> {t}</li>
              ))}
            </ul>
            <Link href="/products" className="btn-outline mt-8">See the catalogue <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <div className="card self-start p-8">
            <h2 className="text-2xl">Business details</h2>
            <dl className="mt-6 space-y-4 text-sm">
              <div><dt className="text-fg/55">Trade name</dt><dd className="mt-1 text-fg/90">{site.legalName}</dd></div>
              <div><dt className="text-fg/55">Address</dt><dd className="mt-1 text-fg/90">{fullAddress}</dd></div>
              <div><dt className="text-fg/55">GSTIN</dt><dd className="mt-1 text-fg/90">{site.gstin}</dd></div>
              <div><dt className="text-fg/55">Nature of business</dt><dd className="mt-1 text-fg/90">Manufacturer, Supplier &amp; Trader</dd></div>
              <div><dt className="text-fg/55">Contact</dt><dd className="mt-1 text-fg/90">{site.phoneDisplay} · {site.email}</dd></div>
            </dl>
            <Link href="/products" className="btn-gold mt-8">Shop the Store <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="section border-t border-fg/[0.14] bg-canvas-alt">
        <div className="container text-center">
          <SectionHeading title="Visit our shop in Pune" intro={`${fullAddress}. ${site.hours.map((h) => `${h.days}: ${h.time}`).join(" · ")}.`} />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Get Directions</a>
            <Link href="/contact" className="btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
