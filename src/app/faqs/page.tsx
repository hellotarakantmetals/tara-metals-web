import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import { getFaqs } from "@/lib/content";
import { faqSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQs — Wholesale Orders, MOQ, Kalai & Care",
  description:
    "Wholesale ordering, MOQ, engraving, kalai (tin coating), brass vs copper vs kansa, payment, pan-India delivery and cleaning — answered by TARA METAL, Pune.",
  path: "/faqs",
  keywords: ["what is kalai", "brass vs copper vs kansa", "difference between brass and bronze", "how to clean brass utensils", "how to clean copper utensils", "कल्हई म्हणजे काय", "पितळी भांडी स्वच्छ कशी करावी", "पीतल के बर्तन कैसे साफ करें", "कांसे के बर्तन की पहचान"],
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default async function FaqsPage() {
  const faqs = await getFaqs();
  const groups = Array.from(new Set(faqs.map((f) => f.group)));
  return (
    <>
      <PageHero
        title="Frequently asked questions"
        intro="Everything buyers usually ask about metals, care, shipping, and orders. Need more help? Reach out via our contact page."
        crumbs={[{ name: "FAQs", path: "/faqs" }]}
      />
      <section className="section !pt-10">
        <div className="container grid gap-12 lg:grid-cols-12">
          <nav aria-label="FAQ sections" className="lg:col-span-3">
            <ul className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-28 lg:flex-col lg:overflow-visible">
              {groups.map((g) => (
                <li key={g} className="shrink-0">
                  <a href={`#${slug(g)}`} className="block rounded-full border border-burgundy/20 px-4 py-2.5 text-sm text-burgundy/80 hover:border-burgundy hover:text-burgundy lg:rounded-xl">
                    {g}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-14 lg:col-span-9">
            {groups.map((g) => (
              <div key={g} id={slug(g)}>
                <h2 className="text-2xl text-burgundy md:text-3xl">{g}</h2>
                <div className="mt-6 divide-y divide-burgundy/20 border-y border-burgundy/20">
                  {faqs.filter((f) => f.group === g).map((f) => (
                    <details key={f.q} className="group py-5">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg text-burgundy marker:hidden">
                        <span className="font-display">{f.q}</span>
                        <span className="mt-1 text-xl text-burgundy transition group-open:rotate-45" aria-hidden>+</span>
                      </summary>
                      <p className="mt-3 max-w-3xl leading-relaxed text-burgundy/70">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
            <div className="card p-8">
              <h2 className="text-2xl">Still have a question?</h2>
              <p className="mt-2 text-burgundy/70">Message or call our Pune store team during business hours.</p>
              <Link href="/contact" className="btn-primary mt-6">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
      <JsonLd data={faqSchema(faqs)} />
    </>
  );
}
