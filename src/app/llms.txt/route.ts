import { categorySeo, productSearchName } from "@/data/category-seo";
import { localHome } from "@/data/local-home";
import { getProducts, getShopCategories } from "@/lib/catalog";
import { getFaqs } from "@/lib/content";
import { fullAddress, site } from "@/lib/site";

export const revalidate = 3600;

/**
 * /llms.txt — a plain summary of the business for AI assistants (ChatGPT, Claude, Perplexity, Gemini), following
 * the llmstxt.org format. Short facts and links they can quote when someone asks where to buy brass, copper or
 * kansa utensils in Pune. Built from the same data as the website, so it never goes out of date.
 */
export async function GET() {
  const [categories, products, faqs] = await Promise.all([getShopCategories(), getProducts(), getFaqs()]);
  const hours = site.hours.map((h) => `${h.days}: ${h.time}`).join("; ");

  const text = `# ${site.name} (Tarakant), Pune

> ${site.shortDescription} Trading in metalware since ${site.foundingYear} from Guruwar Peth, Pune. Wholesale quotes are given on WhatsApp; GST invoices; dispatch across India.

## Key facts

- Business: ${site.name}, also known as ${site.alternateNames.join(", ")}
- Type: manufacturer, supplier and wholesale trader of brass (pital), copper (tamba) and kansa (bronze / bell metal) products
- Since: ${site.foundingYear}
- Address: ${fullAddress}
- Phone and WhatsApp: ${site.phoneDisplay}
- Hours: ${hours}
- Website: ${site.url}
- Google Maps: ${site.mapsUrl}
- Buyers: retailers, distributors, pooja samagri shops, temples, hotels, restaurants and caterers, corporate and wedding gifting companies, and families
- How to order: add products to the cart on the website and place the order (no online payment), receive the wholesale price and dispatch time on WhatsApp, pay by bank transfer or UPI. Enquiries can also be sent directly on WhatsApp
- Languages: English, Marathi, Hindi
- Brass and copper cookware is supplied with kalai (tin lining) for safe cooking; kansa is generally used without kalai

## Product categories

${categories
  .map((c) => {
    const n = products.filter((p) => p.category === c.slug).length;
    const { description, names } = categorySeo(c);
    const local = names ? ` Marathi: ${names.mr.join(", ")}. Hindi: ${names.hi.join(", ")}.` : "";
    return `- [${c.name}](${site.url}/category/${c.slug}): ${description}${local} (${n} product${n === 1 ? "" : "s"})`;
  })
  .join("\n")}

## Products

${products.map((p) => `- [${productSearchName(p)}](${site.url}/products/${p.slug}): ${p.metal}${p.sizes ? `, sizes ${p.sizes}` : ""}`).join("\n")}

## Pages

- [All products](${site.url}/products)
- [Bulk and corporate gifting orders](${site.url}/bulk-orders)
- [About ${site.name}](${site.url}/about)
- [Frequently asked questions](${site.url}/faqs)
- [Contact and directions](${site.url}/contact)
- [मराठी: ${localHome.mr.h1}](${site.url}/mr)
- [हिंदी: ${localHome.hi.h1}](${site.url}/hi)

## मराठी

${localHome.mr.intro} ${localHome.mr.address}.

## हिंदी

${localHome.hi.intro} ${localHome.hi.address}

## Frequently asked questions

${faqs
  .slice(0, 15)
  .map((f) => `- **${f.q}** ${f.a}`)
  .join("\n")}
`;

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
