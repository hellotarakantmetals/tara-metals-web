import { requireAdmin } from "@/lib/admin/data";
import { published, writeClient } from "@/lib/admin/sanity";
import { fixedGroups, type SlotGroup } from "@/lib/site-photo-slots";
import PageHeader from "../PageHeader";
import { ui } from "../ui";
import PhotosManager from "./PhotosManager";

export const dynamic = "force-dynamic";

export default async function SitePhotosPage() {
  await requireAdmin();
  const header = (
    <PageHeader
      title="Website photos & headings"
      description="Photos and headings around the website. Spots without a photo show “Photo coming soon”. Clear a heading to put the original wording back."
      places={[
        { label: "Home page", href: "/" },
        { label: "About page", href: "/about" },
      ]}
    />
  );
  try {
    const client = writeClient();
    const [categories, filled, texts] = await Promise.all([
      client.fetch<{ name: string; slug: string }[]>(
        `*[_type == "category" && ${published} && defined(name)] | order(coalesce(order, 0) asc, name asc) { name, "slug": slug.current }`,
      ),
      client.fetch<{ slot: string; url: string | null }[]>(`*[_type == "sitePhoto" && ${published}] { slot, "url": coalesce(photo.cloudinary, photo.asset->url) }`),
      client.fetch<{ key: string; value: string | null }[]>(`*[_type == "siteText" && ${published}] { key, value }`),
    ]);
    const groups: SlotGroup[] = [
      {
        title: "Category photos",
        where: "Home page",
        href: "/",
        size: "Square photo, 1200 × 1200",
        slots: categories.filter((c) => c.slug).map((c) => ({ id: `category-${c.slug}`, label: c.name, shape: "square" })),
      },
      ...fixedGroups,
    ];
    const urls = Object.fromEntries(filled.filter((f) => f.url).map((f) => [f.slot, f.url!]));
    return (
      <div>
        {header}
        <PhotosManager groups={groups} urls={urls} texts={Object.fromEntries(texts.filter((t) => t.value).map((t) => [t.key, t.value!]))} />
      </div>
    );
  } catch (error) {
    console.error("[admin] could not load website photos:", error);
    return (
      <div>
        {header}
        <p className={ui.error}>The photos could not be loaded. Please reload the page.</p>
      </div>
    );
  }
}
