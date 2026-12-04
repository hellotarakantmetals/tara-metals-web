import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import GalleryGrid, { type GalleryItem } from "@/components/GalleryGrid";
import { ArrowRightIcon } from "@/components/Icons";
import gallery from "@/data/gallery.json";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Gallery — Brass Idols, Lamps & Utensils",
  description: "Photos of brass idols, samai and diyas, copper and kansa utensils, gift hampers and bulk stock at Tara Metals, Guruwar Peth, Pune.",
  path: "/gallery",
});

type Raw = { src: string; photo?: string; alt: string; caption: string; tag: string };

export default function GalleryPage() {
  const items: GalleryItem[] = (gallery as Raw[]).map((g) => ({
    src: g.photo ?? g.src,
    fallback: g.src,
    alt: g.alt,
    caption: g.caption,
    tag: g.tag,
  }));

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="A look at the range"
        intro="Idols, lamps, cookware, gift hampers and brassware from our Pune store. Browse the online catalogue to check live pricing and order directly."
        crumbs={[{ name: "Gallery", path: "/gallery" }]}
      />
      <section className="section !pt-10">
        <div className="container">
          <GalleryGrid items={items} />
          <div className="card mt-14 flex flex-col items-start justify-between gap-5 p-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl">Ready to order from the collection?</h2>
              <p className="mt-2 text-white/65">Explore sizes, pricing, and add items directly to your cart for Shopify Checkout.</p>
            </div>
            <Link href="/products" className="btn-red shrink-0">Shop Catalogue <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
