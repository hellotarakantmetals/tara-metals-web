import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { legalNav, site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const products = await getProducts();

  const main: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "weekly"],
    ["/products", 0.9, "weekly"],
    ["/bulk-orders", 0.8, "monthly"],
    ["/about", 0.7, "monthly"],
    ["/gallery", 0.6, "monthly"],
    ["/faqs", 0.6, "monthly"],
    ["/contact", 0.8, "yearly"],
  ];
  return [
    ...main.map(([path, priority, changeFrequency]) => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency, priority })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...legalNav.map((l) => ({ url: `${site.url}${l.href}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
