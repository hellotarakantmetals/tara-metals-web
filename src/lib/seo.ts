import type { Metadata } from "next";
import { fullAddress, site } from "./site";

type PageMeta = {
  title: string;
  /** Use the title as-is (no "| TARA METAL" suffix) — for the home page. */
  absolute?: boolean;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  noindex?: boolean;
};

/** Consistent metadata (title, description, canonical, Open Graph, Twitter) for every page. */
export function pageMetadata({ title, absolute, description, path, image, keywords, noindex }: PageMeta): Metadata {
  const url = `${site.url}${path}`;
  const ogImage = image ?? "/opengraph-image";
  const fullTitle = absolute ? title : `${title} | ${site.name}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url,
      siteName: site.name,
      title: fullTitle,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${site.name} — ${title}` }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImage] },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

/* ───────────── JSON-LD structured data ───────────── */

export const organizationSchema = (categories: { slug: string; name: string }[] = []) => ({
  "@context": "https://schema.org",
  "@type": ["Store", "WholesaleStore"],
  "@id": `${site.url}/#business`,
  name: site.name,
  alternateName: site.alternateNames,
  legalName: site.legalName,
  foundingDate: site.foundingYear,
  slogan: site.tagline,
  description: site.shortDescription,
  url: site.url,
  logo: `${site.url}/images/brand/tarakant-logo.svg`,
  image: `${site.url}/opengraph-image`,
  telephone: site.phoneE164,
  email: site.email,
  priceRange: "₹₹",
  currenciesAccepted: "INR",
  paymentAccepted: "Bank transfer, UPI",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.mapsUrl,
  openingHours: site.hours.map((h) => h.schema).filter(Boolean),
  areaServed: [{ "@type": "City", name: "Pune" }, { "@type": "State", name: "Maharashtra" }, { "@type": "Country", name: "India" }],
  knowsAbout: [
    "Brass utensils (pital bartan)",
    "Copper utensils (tamba)",
    "Kansa (bronze, bell metal) utensils",
    "Tin lining (kalai) for brass and copper cookware",
    "Brass idols (murti)",
    "Brass samai and diyas",
    "Pooja items",
    "Corporate and festive gifting",
  ],
  taxID: site.gstin,
  sameAs: [...Object.values(site.social).filter(Boolean), site.mapsUrl],
  ...(categories.length
    ? {
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Brass, copper and kansa products",
          itemListElement: categories.map((c) => ({
            "@type": "OfferCatalog",
            name: c.name,
            url: `${site.url}/category/${c.slug}`,
          })),
        },
      }
    : {}),
  contactPoint: {
    "@type": "ContactPoint",
    telephone: site.phoneE164,
    contactType: "sales",
    areaServed: "IN",
    availableLanguage: ["English", "Hindi", "Marathi"],
  },
});

export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  url: site.url,
  name: site.name,
  inLanguage: "en-IN",
  publisher: { "@id": `${site.url}/#business` },
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: `${site.url}${it.path}`,
  })),
});

export const faqSchema = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

export const itemListSchema = (items: { name: string; path: string; image: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: `${site.url}${it.path}`,
    name: it.name,
    image: it.image.startsWith("http") ? it.image : `${site.url}${it.image}`,
  })),
});

export const productSchema = (p: {
  name: string;
  description: string;
  image: string;
  sku: string;
  metal: string;
  path: string;
  category: string;
  price?: string;
  currency?: string;
  available?: boolean;
}) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  description: p.description,
  sku: p.sku,
  material: p.metal,
  category: p.category,
  image: p.image.startsWith("http") ? p.image : `${site.url}${p.image}`,
  url: `${site.url}${p.path}`,
  brand: { "@type": "Brand", name: site.name },
  manufacturer: { "@id": `${site.url}/#business` },
  ...(p.price
    ? {
        offers: {
          "@type": "Offer",
          url: `${site.url}${p.path}`,
          priceCurrency: p.currency ?? "INR",
          price: p.price,
          availability: p.available === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        },
      }
    : {}),
});

export const addressLine = fullAddress;
