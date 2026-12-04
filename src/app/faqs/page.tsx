import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import faqs from "@/data/faqs.json";
import { faqSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQs — Wholesale Orders, MOQ, Kalai & Care",
  description:
    "Wholesale ordering, MOQ, engraving, kalai (tin coating), brass vs copper vs kansa, payment, pan-India delivery and cleaning — answered by Tara Metals, Pune.",
  path: "/faqs",
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function FaqsPage() {
  const groups = Array.from(new Set(faqs.map((f) => f.group)));
  return (
    <>
      <PageHero
        eyebrow="FAQs"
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
                  <a href={`#${slug(g)}`} className="block rounded-full border border-ink-500 px-4 py-2.5 text-sm text-white/75 hover:border-gold hover:text-gold lg:rounded-xl">
                    {g}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-14 lg:col-span-9">
            {groups.map((g) => (
              <div key={g} id={slug(g)}>
                <h2 className="text-2xl text-gold md:text-3xl">{g}</h2>
                <div className="mt-6 divide-y divide-ink-600 border-y border-ink-600">
                  {faqs.filter((f) => f.group === g).map((f) => (
                    <details key={f.q} className="group py-5">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg text-white marker:hidden">
                        <span className="font-display">{f.q}</span>
                        <span className="mt-1 text-xl text-gold transition group-open:rotate-45" aria-hidden>+</span>
                      </summary>
                      <p className="mt-3 max-w-3xl leading-relaxed text-white/65">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
            <div className="card p-8">
              <h2 className="text-2xl">Still have a question?</h2>
              <p className="mt-2 text-white/65">Message or call our Pune store team during business hours.</p>
              <Link href="/contact" className="btn-red mt-6">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
      <JsonLd data={faqSchema(faqs)} />
    </>
  );
}
