import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import { getCategories } from "@/lib/catalog";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/Icons";
import { fullAddress, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";
import { brandTerms } from "@/data/search-terms";

export const metadata: Metadata = pageMetadata({
  title: "Contact & Shop Address, Guruwar Peth, Pune",
  description: `Visit TARA METAL (Tarakant), brass and copper utensils shop at ${site.address.street}, Pune ${site.address.postalCode}. Call or WhatsApp ${site.whatsappDisplay} for wholesale rates.`,
  path: "/contact",
  keywords: [...brandTerms, "brass shop in Pune", "brass utensils shop in Pune", "copper utensils shop in Pune", "brass shop Guruwar Peth", "पितळी भांडी दुकान पुणे", "पीतल के बर्तन की दुकान पुणे"],
});

export default async function ContactPage() {
  const categories = (await getCategories()).map(({ slug, name }) => ({ slug, name }));
  const rows = [
    { Icon: WhatsAppIcon, label: "WhatsApp (quotes)", value: site.whatsappDisplay, href: whatsappLink() },
    { Icon: PhoneIcon, label: "Phone", value: site.phoneDisplay, href: `tel:${site.phoneE164}` },
    { Icon: MailIcon, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { Icon: PinIcon, label: "Shop address", value: fullAddress, href: site.mapsUrl },
    { Icon: ClockIcon, label: "Business hours", value: site.hours.map((h) => `${h.days}: ${h.time}`).join(" · ") },
  ];

  return (
    <>
      <PageHero
        title="Talk to TARA METAL"
        intro="Need a wholesale quote, product sizing or custom bulk gifting? Message us on WhatsApp, call, email, or visit our shop in Guruwar Peth, Pune."
        crumbs={[{ name: "Contact", path: "/contact" }]}
      />
      <section className="section !pt-12">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ul className="space-y-4">
              {rows.map(({ Icon, label, value, href }) => (
                <li key={label} className="card flex gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-burgundy/40 text-burgundy"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-burgundy/70">{label}</p>
                    {href ? (
                      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="mt-1 block break-words text-burgundy underline-offset-4 hover:underline">{value}</a>
                    ) : (
                      <p className="mt-1 text-burgundy">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Get Directions</a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-3xl">Send an enquiry</h2>
            <p className="mt-2 text-burgundy/70">Fill this in and it opens your email client with everything pre-filled.</p>
            <div className="mt-6"><ContactForm categories={categories} /></div>
          </div>
        </div>

        <div className="container mt-14">
          {site.mapsEmbedSrc ? (
            <div className="overflow-hidden rounded-3xl border border-burgundy/30">
              <iframe
                src={site.mapsEmbedSrc}
                title={`Map — ${site.name}, ${site.address.street}, Pune`}
                className="h-[420px] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : (
            <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="card flex flex-col items-center justify-center gap-3 p-12 text-center">
              <PinIcon className="h-8 w-8 text-burgundy" />
              <span className="font-display text-2xl">{site.address.street}, Pune {site.address.postalCode}</span>
              <span className="text-sm text-burgundy">Open in Google Maps →</span>
            </a>
          )}
        </div>
      </section>
    </>
  );
}
