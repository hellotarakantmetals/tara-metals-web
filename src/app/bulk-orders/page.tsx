import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { ArrowRightIcon, BoxIcon, CheckIcon, GiftIcon, SparkIcon, StoreIcon } from "@/components/Icons";
import { pageMetadata } from "@/lib/seo";
import { getSitePhotos } from "@/lib/content";
import { PLACEHOLDER } from "@/lib/site-photo-slots";

export const metadata: Metadata = pageMetadata({
  title: "Bulk Orders & Corporate Gifting",
  description:
    "Logo-engraved copper bottles, brass idols, kansa thali sets, pooja kits and Diwali hampers in bulk — wholesale rates from TARA METAL, Pune.",
  path: "/bulk-orders",
  keywords: ["corporate gifting copper bottle", "Diwali corporate gifts brass", "brass return gifts wholesale", "brass gift items in Pune", "wedding return gifts brass", "logo engraved copper bottle bulk", "पितळी भेटवस्तू", "पीतल के गिफ्ट आइटम"],
});

const programmes = [
  { Icon: StoreIcon, title: "Retail restocking", text: "Regular supply of fast-moving lines for utensil, gift and pooja shops — mixed cartons welcome." },
  { Icon: GiftIcon, title: "Corporate & festive gifting", text: "Diwali, Dussehra, Gudi Padwa and year-end gifts with gift boxes, cards and logo engraving." },
  { Icon: SparkIcon, title: "Weddings & return gifts", text: "Kansa sets, copper glasses, brass diyas and pooja thalis in matched quantities for every guest." },
  { Icon: BoxIcon, title: "Temples, hotels & caterers", text: "Large samais, kalash, bells, patilas, handis and serveware for institutional use." },
];

const ideas = [
  "Copper bottle + 2 glasses in a gift box",
  "Ganesh-Lakshmi idol set for Diwali",
  "Kansa thali set (5 pcs)",
  "Brass pooja thali set",
  "Copper jug with glasses",
  "Brass diya pair with gift sleeve",
  "Brass masala dabba",
  "Engraved brass thali with company logo",
];

export default async function BulkOrdersPage() {
  const photos = await getSitePhotos();
  return (
    <>
      <PageHero
        title="Bulk orders, custom engraving and gift sets"
        intro="Whether you need 50 copper bottles with your logo or 5,000 diyas for Diwali retail, send us the brief and we'll come back with options, rates and timelines."
        crumbs={[{ name: "Bulk Orders", path: "/bulk-orders" }]}
      >
        <Link href="/contact" className="btn-primary">Request Bulk Quote <ArrowRightIcon className="h-4 w-4" /></Link>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionHeading title="Programmes for every kind of buyer" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {programmes.map(({ Icon, title, text }) => (
              <div key={title} className="card p-6">
                <Icon className="h-7 w-7 text-burgundy" />
                <h3 className="mt-4 text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-burgundy/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden border border-burgundy/30">
            <SmartImage src={photos["bulk-orders"] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt="Brass diyas for festive gifting" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl">Gifts people actually keep and use</h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {ideas.map((i) => (
                <li key={i} className="flex gap-3 text-sm text-burgundy/80"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" /> {i}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-3">
          {[
            ["Customisation", "Laser or hand engraving of names, logos and messages; printed gift boxes and sleeves; custom set combinations."],
            ["Lead times", "Ready stock ships in a few working days. Engraved and custom sets need extra time — for Diwali, enquire 3–4 weeks ahead."],
            ["Commercials", "Tiered wholesale pricing by quantity. Advance to confirm, balance before dispatch. GST invoice with every order."],
          ].map(([t, d]) => (
            <div key={t} className="border-l-2 border-burgundy pl-6">
              <h2 className="text-2xl">{t}</h2>
              <p className="mt-3 leading-relaxed text-burgundy/70">{d}</p>
            </div>
          ))}
        </div>
        <div className="container mt-14 text-center">
          <Link href="/products" className="btn-primary">Browse Catalogue &amp; Order Online <ArrowRightIcon className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
