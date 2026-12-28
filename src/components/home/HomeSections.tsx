import Link from "next/link";
import type { StoreCollection, StoreProduct } from "@/lib/shopify/types";
import journal from "@/data/journal.json";
import type { Review } from "@/lib/content";
import { PlusIcon, ShieldIcon, TagIcon, TruckIcon, WhatsAppIcon } from "../Icons";
import SmartImage from "../SmartImage";
import { PLACEHOLDER } from "@/lib/site-photo-slots";
import Carousel from "./Carousel";

export function SectionTitle({ title, subtitle, onBurgundy = false }: { title: string; subtitle?: string; onBurgundy?: boolean }) {
  return (
    <div className="text-center">
      <h2 className="text-[1.9rem] leading-tight md:text-[2.4rem]">{title}</h2>
      <span aria-hidden className="mx-auto mt-4 block h-px w-12 bg-accent" />
      {subtitle && <p className={`mx-auto mt-4 max-w-xl italic ${onBurgundy ? "text-fg/80" : "text-fg/65"}`}>{subtitle}</p>}
    </div>
  );
}

const sets = [
  { tag: "Drinkware", name: "Copper Water Set", items: ["copper-water-bottle", "copper-glass-tumbler"], text: "A copper bottle for the day and a tumbler to pour into." },
  { tag: "Serving", name: "Copper Jug & Glass", items: ["copper-jug", "copper-glass-tumbler"], text: "A hammered jug with matching tumblers for the table." },
  { tag: "Dining", name: "Kansa Dinner Set", items: ["kansa-thali-set", "kansa-katori-bowl"], text: "A kansa thali with extra katoris for a full meal." },
  { tag: "Pooja", name: "Daily Pooja Set", items: ["brass-pooja-thali-set", "brass-diya"], text: "A pooja thali and a brass diya for the daily aarti." },
  { tag: "Festive", name: "Festive Lamp Set", items: ["brass-samai-oil-lamp", "brass-pooja-bell"], text: "A samai and a bell for festivals and special occasions." },
  { tag: "Cooking", name: "Brass Cooking Set", items: ["brass-kadhai-with-kalai", "brass-serving-ladle-set"], text: "A tin-lined brass kadhai with a set of serving ladles." },
];

export function MostLovedSets({ products }: { products: Map<string, StoreProduct> }) {
  const resolved = sets
    .map((s) => ({ ...s, products: s.items.map((slug) => products.get(slug)).filter((p): p is StoreProduct => !!p) }))
    .filter((s) => s.products.length === 2);
  if (!resolved.length) return null;

  return (
    <section className="panel-burgundy py-16 md:py-20">
      <div className="container">
        <SectionTitle onBurgundy title="Most-Loved Sets" subtitle="Pieces that work best together, for the kitchen, the table and the mandir." />
        <Carousel
          label="Product sets"
          className="mt-12"
          itemClassName="w-[85%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
        >
          {resolved.map((s) => (
            <article key={s.name} className="theme-light flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-accent/25 bg-canvas-alt">
              <div className="relative p-5 pb-6">
                <span className="inline-block rounded-full border border-accent/30 bg-surface px-3 py-1 text-xs text-accent">{s.tag}</span>
                <div className="mt-4 flex items-center gap-3">
                  {s.products.map((p, i) => (
                    <div key={p.slug} className="contents">
                      {i > 0 && (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-surface text-accent">
                          <PlusIcon className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <Link href={`/products/${p.slug}`} className="relative block aspect-square flex-1 overflow-hidden bg-canvas" aria-label={p.name}>
                        <SmartImage src={p.photo} fallback={p.image} alt={p.name} sizes="(max-width: 640px) 40vw, 15vw" className="object-cover" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-1 flex-col border-t border-fg/10 bg-canvas p-5">
                <h3 className="text-xl">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg/70">{s.text}</p>
                <p className="mt-auto pt-4 text-sm text-fg/80">
                  {s.products.map((p, i) => (
                    <span key={p.slug}>
                      {i > 0 && " + "}
                      <Link href={`/products/${p.slug}`} className="underline underline-offset-4 hover:text-accent">{p.name}</Link>
                    </span>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </Carousel>
        <div className="mt-10 text-center">
          <Link href="/products" className="btn-primary">
            View all products
          </Link>
        </div>
      </div>
    </section>
  );
}

export function BrandStatement() {
  return (
    <section className="pb-6 pt-16 md:pt-20">
      <p className="container text-center font-display text-[1.5rem] leading-snug text-fg/80 md:text-[2rem]">
        Honest metal, made to be <strong className="font-medium text-accent">used every day</strong> and{" "}
        <strong className="font-medium text-accent">handed down for generations</strong>.
      </p>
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
    <section className="pb-4 pt-8">
      <ul className="container flex flex-wrap justify-center gap-x-12 gap-y-8 sm:gap-x-20">
        {badges.map(({ Icon, label }) => (
          <li key={label.join(" ")} className="flex w-24 flex-col items-center text-center">
            <Icon className="h-9 w-9 text-accent" />
            <span className="mt-3 text-sm leading-snug text-fg/80">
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
                <div className="relative aspect-square overflow-hidden bg-surface">
                  <SmartImage
                    src={c.photo}
                    fallback={c.image}
                    alt={c.name}
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-4 font-display text-lg font-semibold text-accent transition group-hover:text-accent">{c.name}</p>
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
            <Link key={s.title} href={s.href} className="group relative block aspect-[9/16] w-[46%] shrink-0 snap-start overflow-hidden bg-surface sm:w-[30%] lg:w-auto">
              <SmartImage src={photos[`spotlight-${i + 1}`] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt={s.title} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/70 to-transparent" />
              <span className="absolute inset-x-3 top-6 text-center font-display text-lg leading-tight text-white">{texts[`spotlight-${i + 1}`]}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Journal({ photos, texts }: { photos: Record<string, string>; texts: Record<string, string> }) {
  return (
    <section className="border-t border-fg/[0.14] py-16 md:py-20">
      <div className="container">
        <SectionTitle title={texts["journal-heading"]} />
        {/* Swipe row on phones so each photo isn't a full-screen square; 3-column grid from md up. */}
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {journal.map((post, i) => {
            const body = (
              <>
                <div className="relative aspect-square overflow-hidden bg-surface">
                  <SmartImage src={photos[`journal-${i + 1}`] ?? PLACEHOLDER} fallback={PLACEHOLDER} alt="" sizes="(max-width: 640px) 75vw, (max-width: 768px) 45vw, 33vw" className={`object-cover ${"position" in post ? post.position : ""}`} />
                  {!post.href && (
                    <span className="absolute left-4 top-4 rounded-full bg-canvas/80 px-3 py-1 text-xs text-fg/90 backdrop-blur">Coming soon</span>
                  )}
                </div>
                <h3 className="mt-5 font-sans text-base font-normal leading-snug text-fg/90">{texts[`journal-${i + 1}`]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg/65">{post.excerpt}</p>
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
        <svg key={i} viewBox="0 0 20 20" className={`h-5 w-5 ${i < rating ? "fill-accent" : "fill-fg/15"}`} aria-hidden>
          <path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.2 4.7 18l1.1-6L1.4 7.8l6-.8z" />
        </svg>
      ))}
    </div>
  );
}

export function Reviews({ reviews, products, texts }: { reviews: Review[]; products: Map<string, StoreProduct>; texts: Record<string, string> }) {
  if (!reviews.length) return null;
  return (
    <section className="border-t border-fg/[0.14] py-16 md:py-20">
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
              <article key={i} className="flex h-full flex-col overflow-hidden bg-surface text-center">
                <div className="relative aspect-[4/3] bg-canvas-alt">
                  {p && <SmartImage src={p.photo} fallback={p.image} alt={p.name} sizes="(max-width: 640px) 80vw, 25vw" className="object-cover" />}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-relaxed text-fg/80">{r.text}</p>
                  <div className="mt-auto pt-5">
                    <Stars rating={r.rating} />
                    <p className="mt-3 text-sm font-medium text-fg/90">{r.name}</p>
                    {p && <p className="mt-1 text-xs text-fg/55">{p.name}</p>}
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
  { value: "1000+", label: "Clients", text: "Retailers, temples, caterers and gifting businesses across India." },
  { value: "25+", label: "Years", text: "Of craftsmanship in copper, brass and bronze, since 2000." },
];

/** "Makers of premium kitchen essentials": two big numbers either side of an arch-shaped photo (stacked on phones). */
export function LegacyStats({ photos, texts }: { photos: Record<string, string>; texts: Record<string, string> }) {
  return (
    <section className="py-16 md:py-24" aria-labelledby="legacy-heading">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Copper, brass &amp; bronze by professional artisans</p>
          <h2 id="legacy-heading" className="mt-4 text-[2rem] leading-tight md:text-[2.6rem]">
            {texts["legacy-heading"]}
          </h2>
          <p className="mt-4 text-lg text-fg/70">A legacy of craftsmanship since 2000.</p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 items-center gap-y-12 md:mt-16 md:grid-cols-[1fr_auto_1fr] md:gap-x-14">
          {legacyStats.map((s, i) => (
            <div
              key={s.label}
              className={`px-3 text-center sm:px-6 ${i === 0 ? "order-1 border-r border-accent/40 md:order-1 md:border-r-0" : "order-2 md:order-3"}`}
            >
              <p className="font-display text-[3rem] font-medium leading-none text-heading sm:text-[3.75rem] md:text-[4.5rem]">{s.value}</p>
              <p className="mt-3 font-display text-xl text-heading md:text-2xl">{s.label}</p>
              <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-relaxed text-fg/65">{s.text}</p>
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
