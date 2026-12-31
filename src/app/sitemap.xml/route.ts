import { getProducts, getShopCategories } from "@/lib/catalog";
import { isUploadedPhoto } from "@/lib/photo-url";
import { legalNav, site } from "@/lib/site";

export const revalidate = 3600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const abs = (src: string) => (src.startsWith("http") ? src : `${site.url}${src}`);
/** Only our own photos go in the sitemap (local files and the ones uploaded in the admin), not stock photos from other sites. */
const ownPhoto = (src?: string) => !!src && !src.endsWith(".svg") && (src.startsWith("/") || isUploadedPhoto(src));

type Entry = { path: string; priority: number; changefreq: string; images?: { src: string; title: string }[] };

/**
 * sitemap.xml with every page Google should index, including one page per category and the product photos
 * (an image sitemap, so photos can show up in Google Images). Built by hand because Next 14's sitemap helper
 * can't list images.
 */
export async function GET() {
  const [products, categories] = await Promise.all([getProducts(), getShopCategories()]);

  const entries: Entry[] = [
    { path: "/", priority: 1, changefreq: "weekly" },
    { path: "/mr", priority: 0.9, changefreq: "weekly" },
    { path: "/hi", priority: 0.9, changefreq: "weekly" },
    { path: "/products", priority: 0.9, changefreq: "weekly" },
    ...categories.map((c) => ({
      path: `/category/${c.slug}`,
      priority: 0.85,
      changefreq: "weekly",
      images: ownPhoto(c.photo) ? [{ src: c.photo!, title: c.name }] : [],
    })),
    { path: "/bulk-orders", priority: 0.8, changefreq: "monthly" },
    { path: "/contact", priority: 0.8, changefreq: "yearly" },
    { path: "/about", priority: 0.7, changefreq: "monthly" },
    { path: "/gallery", priority: 0.6, changefreq: "monthly" },
    { path: "/faqs", priority: 0.6, changefreq: "monthly" },
    ...products.map((p) => ({
      path: `/products/${p.slug}`,
      priority: 0.7,
      changefreq: "monthly",
      images: [p.photo, ...p.images.map((i) => i.url)].filter(ownPhoto).filter((s, i, all) => all.indexOf(s) === i).slice(0, 5).map((src) => ({ src: src!, title: p.name })),
    })),
    ...legalNav.map((l) => ({ path: l.href, priority: 0.2, changefreq: "yearly" })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries
  .map(
    (e) => `<url>
<loc>${esc(`${site.url}${e.path === "/" ? "" : e.path}`)}</loc>
<changefreq>${e.changefreq}</changefreq>
<priority>${e.priority}</priority>${(e.images ?? [])
      .map((i) => `\n<image:image><image:loc>${esc(abs(i.src))}</image:loc><image:title>${esc(i.title)}</image:title></image:image>`)
      .join("")}
</url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
