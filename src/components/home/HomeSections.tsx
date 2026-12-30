import Link from "next/link";
import type { StoreCollection, StoreProduct } from "@/lib/shopify/types";
import journal from "@/data/journal.json";
import type { Review } from "@/lib/content";
import { ShieldIcon, TagIcon, TruckIcon, WhatsAppIcon } from "../Icons";
import SmartImage from "../SmartImage";
import { PLACEHOLDER } from "@/lib/site-photo-slots";
import Carousel from "./Carousel";

export function SectionTitle({ title, subtitle, bg }: { title: string; subtitle?: string; bg?: "light" | "dark" }) {
  return (
    <div className="text-center">
      <h2 className={`text-3xl leading-tight md:text-5xl font-semibold uppercase ${bg === "dark" ? "text-bone" : "text-burgundy"}`}>{title}</h2>
      <span aria-hidden className="mx-auto mt-4 block h-0.5 rounded-xl w-1/4 bg-marigold" />
      {subtitle && <p className={`mx-auto mt-4 max-w-xl italic ${bg === "dark" ? "text-bone/70" : "text-burgundy/70"}`}>{subtitle}</p>}
    </div>
  );
}

export function BrandStatement() {
  return (
    <section className="pb-6 pt-16 md:pt-20">
      <SectionTitle title="A Trust Built on Quality" subtitle="Honest metal, made to be used everyday and handed down for generations" /> 
      {/* <p className="container text-center font-display text-[1.5rem] leading-snug text-burgundy/80 md:text-[2rem]">
        Honest metal, made to be <strong className="font-medium text-burgundy">used every day</strong> and{" "}
        <strong className="font-medium text-burgundy">handed down for generations</strong>.
      </p> */}
    </section>
  );
}

const badges = [
  { Icon: ShieldIcon, label: ["Metal as", "described"] },
  { Icon: TagIcon, label: ["GST", "invoices"] },
  { Icon: TruckIcon, label: ["Pan-India", "dispatch"] },
  { Icon: WhatsAppIcon, label: ["Quick quotes", "on WhatsApp"] },
];

export function TrustBadges() {
  return (
    <section className="pt-8 pb-16 md:pb-20">
      <ul className="container flex flex-wrap justify-center gap-x-12 gap-y-8 sm:gap-x-20">
        {badges.map(({ Icon, label }) => (
          <li key={label.join(" ")} className="flex w-24 flex-col items-center text-center">
            <Icon className="h-9 w-9 text-burgundy" />
            <span className="mt-3 text-sm leading-snug text-burgundy/80">
              {label[0]}
              <br />
              {label[1]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CategoryTiles({ categories, texts }: { categories: StoreCollection[]; texts: Record<string, string> }) {
  return (
    <section className="py-16 md:py-20">
      <div className="container">
        <SectionTitle title={texts["categories-heading"]} />
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {categories.map((c) => {
            return (
              <Link key={c.slug} href={`/category/${c.slug}`} className="group text-center">
                <div className="relative aspect-square overflow-hidden bg-burgundy/[0.06]">
                  <SmartImage
                    src={c.photo}
                    fallback={c.image}
                    alt={c.name}
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-4 font-display text-lg font-semibold text-burgundy underline-offset-4 group-hover:underline">{c.name}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Only photos without captions printed on them — the overlay title would collide with baked-in text.
const spotlight = [
  { title: "Hammered Copper Glasses", src: "/images/real/copper-glasses-pair.jpg", href: "/products/copper-glass-tumbler" },
  { title: "Engraved Copper Bottle", src: "/images/real/copper-bottle-elephant-engraving.jpg", href: "/products/copper-water-bottle" },
  { title: "Brass Cow & Calf", src: "/images/real/brass-cow-calf-idols.jpg", href: "/category/brass-murti-and-handicrafts" },
  { title: "Hammered Copper Jug", src: "/images/real/copper-jug-lid-side.jpg", href: "/products/copper-jug" },
  { title: "Antique Copper Vase", src: "/images/real/antique-copper-vase.jpg", href: "/category/copper-bottles" },
];

export function Spotlight({ photos, texts }: { photos: Record<string, string>; texts: Record<string, string> }) {
  return (
    <section className="pb-16 md:pb-20">
      <div className="container">
        <SectionTitle title={texts["spotlight-heading"]} />
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-5 lg:px-0 [&::-webkit-scrollbar]:hidden">
          {spotlight.map((s, i) => (
            <Link key={s.title} href={s.href} className="group relative block aspect-[9/16] w-[46%] shrink-0 snap-start overflow-hidden bg-burgundy/[0.06] sm:w-[30%] lg:w-auto">
              <SmartImage src={photos[`spotlight-${i + 1}`] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt={s.title} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-burgundy/80 to-transparent" />
              <span className="absolute inset-x-3 top-6 text-center font-display text-lg leading-tight text-bone">{texts[`spotlight-${i + 1}`]}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Journal({ photos, texts }: { photos: Record<string, string>; texts: Record<string, string> }) {
  return (
    <section className="border-t border-burgundy/15 py-16 md:py-20">
      <div className="container">
        <SectionTitle title={texts["journal-heading"]} />
        {/* Swipe row on phones so each photo isn't a full-screen square; 3-column grid from md up. */}
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {journal.map((post, i) => {
            const body = (
              <>
                <div className="relative aspect-square overflow-hidden bg-burgundy/[0.06]">
                  <SmartImage src={photos[`journal-${i + 1}`] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt="" sizes="(max-width: 640px) 75vw, (max-width: 768px) 45vw, 33vw" className={`object-cover ${"position" in post ? post.position : ""}`} />
                  {!post.href && (
                    <span className="absolute left-4 top-4 rounded-full bg-bone/80 px-3 py-1 text-xs text-burgundy backdrop-blur">Coming soon</span>
                  )}
                </div>
                <h3 className="mt-5 font-sans text-base font-normal leading-snug text-burgundy">{texts[`journal-${i + 1}`]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-burgundy/70">{post.excerpt}</p>
              </>
            );
            const item = "w-[75%] shrink-0 snap-start sm:w-[45%] md:w-auto";
            return post.href ? (
              <Link key={post.title} href={post.href} className={`group block ${item}`}>{body}</Link>
            ) : (
              <article key={post.title} className={item}>{body}</article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex justify-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={`h-5 w-5 ${i < rating ? "fill-marigold" : "fill-burgundy/15"}`} aria-hidden>
          <path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.2 4.7 18l1.1-6L1.4 7.8l6-.8z" />
        </svg>
      ))}
    </div>
  );
}

export function Reviews({ reviews, products, texts }: { reviews: Review[]; products: Map<string, StoreProduct>; texts: Record<string, string> }) {
  if (!reviews.length) return null;
  return (
    <section className="border-t border-burgundy/15 py-16 md:py-20">
      <div className="container">
        <SectionTitle title={texts["reviews-heading"]} />
        <Carousel
          label="Customer reviews"
          className="mt-12"
          itemClassName="w-[80%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]"
        >
          {reviews.map((r, i) => {
            const p = products.get(r.product);
            return (
              <article key={i} className="flex h-full flex-col overflow-hidden bg-bone text-center">
                <div className="relative aspect-[4/3] bg-burgundy/[0.06]">
                  {p && <SmartImage src={p.photo} fallback={p.image} alt={p.name} sizes="(max-width: 640px) 80vw, 25vw" className="object-cover" />}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-relaxed text-burgundy/80">{r.text}</p>
                  <div className="mt-auto pt-5">
                    <Stars rating={r.rating} />
                    <p className="mt-3 text-sm font-medium text-burgundy">{r.name}</p>
                    {p && <p className="mt-1 text-xs text-burgundy/70">{p.name}</p>}
                  </div>
                </div>
              </article>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}

const legacyStats = [
  { value: "1000+", label: "Clients", text: "retailers, temples, caterers and gifting businesses across India." },
  { value: "25+", label: "Years", text: "of craftsmanship in copper, brass and bronze, since 2000." },
];

/** "Makers of premium kitchen essentials": two big numbers either side of an arch-shaped photo (stacked on phones). */
export function LegacyStats({ photos, texts }: { photos: Record<string, string>; texts: Record<string, string> }) {
  return (
    <section className="py-16 md:py-24 bg-burgundy" aria-labelledby="legacy-heading">
      <div className="container">
        <div className="mx-auto max-w-full text-center">
          <SectionTitle title={texts["legacy-heading"]} subtitle={texts["legacy-subheading"]} bg="dark" />
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 items-center gap-y-12 md:mt-16 md:grid-cols-[1fr_auto_1fr] md:gap-x-14">
          {legacyStats.map((s, i) => (
            <div
              key={s.label}
              className={`px-3 text-center sm:px-6 ${i === 0 ? "order-1 border-r border-burgundy/40 md:order-1 md:border-r-0" : "order-2 md:order-3"}`}
            >
              <p className="font-display text-[3rem] font-medium leading-none text-marigold sm:text-[3.75rem] md:text-[4.5rem]">{s.value}</p>
              <p className="mt-3 font-display text-xl text-bone md:text-2xl">{s.label}</p>
              <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-relaxed text-bone/70">{s.text}</p>
            </div>
          ))}

          <div className="order-3 col-span-2 md:order-2 md:col-span-1">
            <div className="relative mx-auto aspect-square w-56 overflow-hidden rounded-full sm:w-64 md:w-72">
              <SmartImage
                src={photos.dish ?? "/images/site/metals-dish.png"}
                fallback={PLACEHOLDER}
                alt="Plate in three metals: copper top half, brass and bronze quarters below"
                sizes="(max-width: 768px) 256px, 288px"
                className="scale-[1.31] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
