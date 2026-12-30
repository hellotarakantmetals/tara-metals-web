import Link from "next/link";
import type { Metadata } from "next";
import { localHome, type LocalLang } from "@/data/local-home";
import { categorySeo } from "@/data/category-seo";
import { getProducts, getShopCategories } from "@/lib/catalog";
import { faqSchema, homeLanguages, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp";
import FaqList from "./FaqList";
import { WhatsAppIcon } from "./Icons";
import JsonLd from "./JsonLd";
import PageHero from "./PageHero";

export const localHomeMetadata = (lang: LocalLang): Metadata => {
  const t = localHome[lang];
  return pageMetadata({
    title: t.title,
    absolute: true,
    description: t.description,
    path: `/${lang}`,
    keywords: t.keywords,
    languages: homeLanguages,
    locale: `${lang}_IN`,
  });
};

/** The Marathi and Hindi pages: who we are, the categories, metals, ordering and questions, in one language. */
export default async function LocalHomePage({ lang }: { lang: LocalLang }) {
  const t = localHome[lang];
  const [categories, products] = await Promise.all([getShopCategories(), getProducts()]);
  const count = (slug: string) => products.filter((p) => p.category === slug).length;
  // Two categories can share a name; list each name once, linked to the one with more products.
  const names = new Map<string, string>();
  for (const c of categories) {
    const name = categorySeo(c).names?.[lang].join(", ") ?? c.name;
    const listed = names.get(name);
    if (!listed || count(c.slug) > count(listed)) names.set(name, c.slug);
  }

  return (
    // "notranslate": this text is already in the visitor's language, so the header's translator must leave it alone.
    <div lang={lang} translate="no" className="devanagari notranslate">
      <PageHero title={t.h1} intro={t.intro} crumbs={[{ name: t.label, path: `/${lang}` }]}>
        <div className="flex flex-wrap gap-3">
          <Link href="/products" className="btn-primary">{t.allProducts}</Link>
          <a href={whatsappLink(t.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <WhatsAppIcon className="h-4 w-4" /> {t.whatsapp}
          </a>
        </div>
      </PageHero>

      <section className="section !pt-14">
        <div className="container">
          <h2 className="text-2xl md:text-3xl">{t.productsHeading}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...names].map(([name, slug]) => (
              <li key={slug}>
                <Link href={`/category/${slug}`} className="card block h-full px-5 py-4 font-semibold text-burgundy transition">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section !pt-14">
        <div className="container">
          <h2 className="text-2xl md:text-3xl">{t.metalsHeading}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {t.metals.map((m) => (
              <div key={m.name} className="card p-6">
                <h3 className="text-xl text-burgundy">{m.name}</h3>
                <p className="mt-2 leading-relaxed text-burgundy/80">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section !pt-14">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl md:text-3xl">{t.stepsHeading}</h2>
            <ol className="mt-6 list-decimal space-y-3 pl-6 leading-relaxed text-burgundy/80">
              {t.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl">{t.buyersHeading}</h2>
            <p className="mt-6 leading-relaxed text-burgundy/80">{t.buyers}</p>
          </div>
        </div>
      </section>

      <section className="section !pt-14">
        <div className="container">
          <h2 className="mb-6 text-2xl md:text-3xl">{t.faqHeading}</h2>
          <FaqList faqs={t.faqs} />
        </div>
      </section>

      <section className="section !pt-14">
        <div className="container">
          <h2 className="text-2xl md:text-3xl">{t.visitHeading}</h2>
          <address className="mt-4 not-italic leading-relaxed text-burgundy/80">
            {t.address}
            <br />
            {t.hours}
            <br />
            <a href={`tel:${site.phoneE164}`} className="underline-offset-4 hover:underline">{site.phoneDisplay}</a>
          </address>
          <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-6">{t.directions}</a>
        </div>
      </section>

      <JsonLd data={{ ...faqSchema(t.faqs), "@id": `${site.url}/${lang}#faq`, inLanguage: `${lang}-IN`, about: { "@id": `${site.url}/#business` } }} />
    </div>
  );
}
