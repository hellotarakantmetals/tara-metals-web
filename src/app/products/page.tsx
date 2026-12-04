import { Suspense } from "react";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProductsBrowser from "@/components/ProductsBrowser";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/catalog";
import { itemListSchema, pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Brass, Copper & Kansa Products Store",
  description:
    "Shop brass kadhai & handi, kansa thali sets, copper bottles, brass Ganesha & Lakshmi idols, samai, diyas & pooja thalis online from Tara Metals, Pune.",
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
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <>
      <PageHero
        eyebrow="Online Store"
        title="Our Products"
        intro="Cookware, kitchenware, idols and pooja essentials in brass, copper and kansa. Choose your size, add to cart, and complete your order securely through Shopify Checkout."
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

          <p className="mt-12 text-center text-sm text-white/45">
            Handmade metalware may carry subtle artisan marks and natural variations in weight and finish.
          </p>
        </div>
      </section>

      <JsonLd data={itemListSchema(products.map((p) => ({ name: p.name, path: `/products/${p.slug}`, image: p.photo ?? p.image })))} />
    </>
  );
}
