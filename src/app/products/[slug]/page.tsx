import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import ProductDetailClient from "@/components/ProductDetailClient";
import JsonLd from "@/components/JsonLd";
import { categorySeo, productSearchName } from "@/data/category-seo";
import { getCategories, getProduct, getProducts, getRelatedProducts } from "@/lib/catalog";
import { pageMetadata, productSchema } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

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
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const name = productSearchName(p);
  const metal = p.metal.toLowerCase();
  const names = categorySeo({ slug: p.category, name: p.category }).names;
  return pageMetadata({
    title: `${name} Wholesale in Pune`,
    description: clamp(
      `${name}${name.toLowerCase().includes(metal) ? "" : ` in ${metal}`}${p.sizes ? ` (${p.sizes})` : ""}. Wholesale supply from TARA METAL, Guruwar Peth, Pune. Get a quote on WhatsApp · pan-India dispatch.`
    ),
    path: `/products/${p.slug}`,
    image: p.photo,
    keywords: [name, `${name} price`, `${name} wholesale`, `${name} Pune`, p.categoryName ?? p.category, ...(names ? [...names.mr, ...names.hi] : [])],
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [p, allCategories] = await Promise.all([getProduct(slug), getCategories()]);
  if (!p) notFound();

  const cat = allCategories.find((c) => c.slug === p.category);
  const related = await getRelatedProducts(p, 4);
  const names = categorySeo({ slug: p.category, name: p.category }).names;
  const categoryName = p.categoryName ?? cat?.name ?? p.category;

  return (
    <>
      <PageHero
        title={p.name}
        intro={`From our ${categoryName} range${names ? ` (${names.mr[0]}, ${names.hi[0]})` : ""}. Wholesale supply from TARA METAL (Tarakant), Guruwar Peth, Pune.`}
        crumbs={[
          { name: "Our Products", path: "/products" },
          { name: categoryName, path: `/category/${p.category}` },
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
          name: productSearchName(p),
          alternateName: p.name,
          description: p.description,
          image: p.photo ?? p.image,
          // Many products have no code yet; leave it out rather than publish an empty one.
          sku: p.sku || undefined,
          metal: p.metal,
          path: `/products/${p.slug}`,
          category: categoryName,
        })}
      />
    </>
  );
}
