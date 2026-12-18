import { Suspense } from "react";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProductsBrowser from "@/components/ProductsBrowser";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import FaqList from "@/components/FaqList";
import { getProducts, getShopCategories } from "@/lib/catalog";
import { getFaqs } from "@/lib/content";
import { faqSchema, itemListSchema, pageMetadata } from "@/lib/seo";

// The questions shown under the product list: metals and care (the rest live on the FAQs page).
const SHOP_FAQ_GROUPS = ["Products & Metals", "Care & Maintenance"];

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Brass, Copper & Kansa Utensils Wholesale — All Products",
  description:
    "Brass utensils (pital), copper utensils (tamba) and kansa thalis, plus brass samai, diyas, idols and pooja items. Wholesale from TARA METAL, Guruwar Peth, Pune.",
  path: "/products",
  keywords: [
    "brass kadhai online",
    "kansa thali set",
    "copper bottle Pune",
    "brass Ganesh idol",
    "brass samai Pune",
    "pooja thali set",
  ],
});

export default async function ProductsPage() {
  const [products, categories, allFaqs] = await Promise.all([getProducts(), getShopCategories(), getFaqs()]);
  const faqs = SHOP_FAQ_GROUPS.flatMap((g) => allFaqs.filter((f) => f.group === g));

  return (
    <>
      <PageHero
        title="Our Products"
        intro="Brass, copper and kansa utensils, cookware with kalai, samai and diyas, murtis and pooja items. Pick a product and size, then get a wholesale quote on WhatsApp."
        crumbs={[{ name: "Our Products", path: "/products" }]}
      />

      <section className="section !pt-10">
        <div className="container">
          <Suspense
            fallback={
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            }
          >
            <ProductsBrowser products={products} categories={categories} />
          </Suspense>

          <p className="mt-12 text-center text-sm text-fg/55">
            Handmade metalware may carry subtle artisan marks and natural variations in weight and finish.
          </p>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="section bg-canvas-alt !pt-14" aria-labelledby="shop-faqs">
          <div className="container">
            <h2 id="shop-faqs" className="mb-8 text-center text-3xl md:text-4xl">
              Frequently Asked Questions
            </h2>
            <FaqList faqs={faqs.map((f) => ({ q: f.q, a: f.a }))} />
          </div>
        </section>
      )}

      <JsonLd data={[itemListSchema(products.map((p) => ({ name: p.name, path: `/products/${p.slug}`, image: p.photo ?? p.image }))), ...(faqs.length ? [faqSchema(faqs)] : [])]} />
    </>
  );
}
