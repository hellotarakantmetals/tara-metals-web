import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import GalleryGrid, { type GalleryItem } from "@/components/GalleryGrid";
import { ArrowRightIcon } from "@/components/Icons";
import { getGallery } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Gallery — Brass Idols, Lamps & Utensils",
  description: "Photos of brass idols, samai and diyas, copper and kansa utensils and corporate gift sets from TARA METAL, Guruwar Peth, Pune.",
  path: "/gallery",
  keywords: ["brass samai photos", "brass diya designs", "brass idols Pune", "copper utensils photos", "समई फोटो", "पितळी मूर्ती", "पीतल का दीपक"],
});

export default async function GalleryPage() {
  const items: GalleryItem[] = (await getGallery()).map((g) => ({
    src: g.photo ?? g.src,
    fallback: g.src,
    alt: g.alt,
    caption: g.caption,
    tag: g.tag,
    square: g.square,
  }));

  return (
    <>
      <PageHero
        title="A look at the range"
        intro="Idols, lamps, cookware, gift sets and brassware from our Pune store. Browse the catalogue and get a quote on WhatsApp."
        crumbs={[{ name: "Gallery", path: "/gallery" }]}
      />
      <section className="section !pt-10">
        <div className="container">
          <GalleryGrid items={items} />
          <div className="card mt-14 flex flex-col items-start justify-between gap-5 p-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl">Ready to order from the collection?</h2>
              <p className="mt-2 text-burgundy/70">Pick the pieces and sizes you need, then send us a quote request on WhatsApp.</p>
            </div>
            <Link href="/products" className="btn-primary shrink-0">View Catalogue <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
