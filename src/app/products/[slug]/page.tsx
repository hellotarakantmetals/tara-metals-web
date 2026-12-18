import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import ProductDetailClient from "@/components/ProductDetailClient";
import JsonLd from "@/components/JsonLd";
import { getCategories, getProduct, getProducts, getRelatedProducts } from "@/lib/catalog";
import { pageMetadata, productSchema } from "@/lib/seo";

type Props = { params: { slug: string } };

/** Keep meta descriptions inside Google's ~155-character snippet, cutting on a word boundary. */
const clamp = (s: string, max = 155) =>
  s.length <= max ? s : s.slice(0, s.lastIndexOf(" ", max - 1)).replace(/[,.;:—-]+$/, "") + "…";

export const revalidate = 60;

export async function generateStaticParams() {
  const products = await getProducts();
  // Pre-build the first 100; the rest are built on their first visit, so a large catalogue doesn't slow down deploys.
  return products.slice(0, 100).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct(params.slug);
  if (!p) return {};
  return pageMetadata({
    title: `${p.name} — Wholesale | TARA METAL Pune`,
    description: clamp(
      `${p.name} in ${p.metal}${p.sizes ? ` (${p.sizes})` : ""}. Wholesale supply from TARA METAL, Guruwar Peth, Pune. Get a quote on WhatsApp · pan-India dispatch.`
    ),
    path: `/products/${p.slug}`,
    image: p.photo,
    keywords: [`${p.name} wholesale`, `${p.name} Pune`, `${p.metal} ${p.categoryName ?? p.category}`],
  });
}

export default async function ProductPage({ params }: Props) {
  const [p, allCategories] = await Promise.all([getProduct(params.slug), getCategories()]);
  if (!p) notFound();

  const cat = allCategories.find((c) => c.slug === p.category);
  const related = await getRelatedProducts(p, 4);
  const firstVariant = p.variants[0];

  return (
    <>
      <PageHero
        title={p.name}
        crumbs={[
          { name: "Our Products", path: "/products" },
          { name: p.categoryName ?? cat?.name ?? p.category, path: `/category/${p.category}` },
          { name: p.name, path: `/products/${p.slug}` },
        ]}
      />

      <section className="section !pt-12">
        <ProductDetailClient product={p} />
      </section>

      {related.length > 0 && (
        <section className="section bg-canvas-alt">
          <div className="container">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-3xl">More in {p.categoryName ?? cat?.name ?? "this collection"}</h2>
              <Link href={`/category/${p.category}`} className="text-sm text-accent hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r.slug} product={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      <JsonLd
        data={productSchema({
          name: p.name,
          description: p.description,
          image: p.photo ?? p.image,
          sku: firstVariant?.sku || p.sku,
          metal: p.metal,
          path: `/products/${p.slug}`,
          category: p.categoryName ?? cat?.name ?? p.category,
        })}
      />
    </>
  );
}
