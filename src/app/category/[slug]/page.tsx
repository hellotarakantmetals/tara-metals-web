import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import FaqList from "@/components/FaqList";
import JsonLd from "@/components/JsonLd";
import { ArrowRightIcon } from "@/components/Icons";
import { categorySeo } from "@/data/category-seo";
import { getProducts, getShopCategories } from "@/lib/catalog";
import { faqSchema, itemListSchema, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

/**
 * One indexable page per category (for example /category/brass-samai), so each category can rank on Google
 * for its own searches. The filter on /products stays for browsing; it can't rank because it's one URL.
 * Only categories with products get a page; an empty one returns 404 until a product is added.
 */
export async function generateStaticParams() {
  return (await getShopCategories()).map((c) => ({ slug: c.slug }));
}

async function load(slug: string) {
  const [categories, products] = await Promise.all([getShopCategories(), getProducts()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  return { category, categories, products: products.filter((p) => p.category === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return {};
  const seo = categorySeo(data.category);
  return pageMetadata({
    title: seo.title,
    absolute: true,
    description: seo.description,
    path: `/category/${data.category.slug}`,
    image: data.category.photo,
    keywords: seo.keywords,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { category, categories, products } = data;
  const seo = categorySeo(category);
  const path = `/category/${category.slug}`;
  const others = categories.filter((c) => c.slug !== category.slug);

  return (
    <>
      <PageHero title={seo.h1} intro={seo.intro[0]} crumbs={[{ name: "Our Products", path: "/products" }, { name: category.name, path }]} />

      <section className="section !pt-10">
        <div className="container">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-3xl space-y-3 text-burgundy/80">
              {seo.intro.slice(1).map((p) => (
                <p key={p}>{p}</p>
              ))}
              {seo.names && (
                <p className="devanagari notranslate" translate="no">
                  In Marathi: <span lang="mr">{seo.names.mr.join(", ")}</span>. In Hindi: <span lang="hi">{seo.names.hi.join(", ")}</span>.
                </p>
              )}
            </div>
          </div>

          <h2 className="mt-12 text-2xl md:text-3xl">
            {category.name} <span className="text-burgundy/70">({products.length})</span>
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.slug} product={p} priority={i < 4} />
            ))}
          </div>
        </div>
      </section>

      {seo.faqs.length > 0 && (
        <section className="section !pt-14" aria-labelledby="category-faqs">
          <div className="container">
            <h2 id="category-faqs" className="mb-4 text-2xl">
              {category.name}: questions buyers ask
            </h2>
            <FaqList faqs={seo.faqs} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="section !pt-14" aria-labelledby="more-categories">
          <div className="container">
            <h2 id="more-categories" className="text-2xl md:text-3xl">
              More from TARA METAL
            </h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {others.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="inline-flex rounded-full border border-burgundy/20 px-4 py-2 text-sm font-semibold text-burgundy/80 transition hover:border-burgundy hover:text-burgundy">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/products" className="btn-link mt-8">
              See all products <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${site.url}${path}#page`,
            url: `${site.url}${path}`,
            name: seo.title,
            description: seo.description,
            inLanguage: "en-IN",
            isPartOf: { "@id": `${site.url}/#website` },
            about: { "@id": `${site.url}/#business` },
          },
          itemListSchema(products.map((p) => ({ name: p.name, path: `/products/${p.slug}`, image: p.photo ?? p.image }))),
          ...(seo.faqs.length ? [faqSchema(seo.faqs)] : []),
        ]}
      />
    </>
  );
}
