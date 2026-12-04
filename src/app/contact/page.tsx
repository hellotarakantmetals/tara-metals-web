import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import EnquireButton from "@/components/EnquireButton";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/Icons";
import { fullAddress, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Contact — Tara Metals Pune",
  description: `Get a wholesale quote from Tara Metals on WhatsApp ${site.whatsappDisplay}, call ${site.phoneDisplay}, email ${site.email}, or visit our shop at ${site.address.street}, Pune ${site.address.postalCode}.`,
  path: "/contact",
});

export default function ContactPage() {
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
        title="Talk to Tara Metals"
        intro="Need a wholesale quote, product sizing or custom bulk gifting? Message us on WhatsApp, call, email, or visit our shop in Guruwar Peth, Pune."
        crumbs={[{ name: "Contact", path: "/contact" }]}
      />
      <section className="section !pt-12">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ul className="space-y-4">
              {rows.map(({ Icon, label, value, href }) => (
                <li key={label} className="card flex gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-white/45">{label}</p>
                    {href ? (
                      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="mt-1 block break-words text-white hover:text-gold">{value}</a>
                    ) : (
                      <p className="mt-1 text-white">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <EnquireButton label="Get a Quote on WhatsApp" />
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Get Directions</a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-3xl">Send an enquiry</h2>
            <p className="mt-2 text-white/65">Fill this in and it opens your email client with everything pre-filled.</p>
            <div className="mt-6"><ContactForm /></div>
          </div>
        </div>

        <div className="container mt-14">
          {site.mapsEmbedSrc ? (
            <div className="overflow-hidden rounded-3xl border border-gold/30">
              <iframe
                src={site.mapsEmbedSrc}
                title={`Map — ${site.name}, ${site.address.street}, Pune`}
                className="h-[420px] w-full grayscale invert-[.92] hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : (
            <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="card flex flex-col items-center justify-center gap-3 p-12 text-center">
              <PinIcon className="h-8 w-8 text-gold" />
              <span className="font-display text-2xl">{site.address.street}, Pune {site.address.postalCode}</span>
              <span className="text-sm text-gold">Open in Google Maps →</span>
            </a>
          )}
        </div>
      </section>
    </>
  );
}
