import { listHero, requireAdmin } from "@/lib/admin/data";
import { writeClient } from "@/lib/admin/sanity";
import { corridorPhotos } from "@/lib/real-photos";
import PageHeader from "../PageHeader";
import { ui } from "../ui";
import HeroManager from "./HeroManager";

export const dynamic = "force-dynamic";

export default async function HeroAdminPage() {
  await requireAdmin();
  const header = (
    <PageHeader
      title="Home banner"
      description="The moving photos at the very top of your home page, behind “Brass, Copper & Kansa”."
      places={[{ label: "Home page, top", href: "/" }]}
    />
  );
  try {
    let rows = await listHero();
    // First visit: copy the website's built-in banner photos into the list, so each one can be replaced or removed.
    if (rows.length === 0) {
      const tx = writeClient().transaction();
      // Fixed ids, so two page loads at the same moment can't copy them twice.
      corridorPhotos.forEach((p, i) => tx.createIfNotExists({ _id: `hero-builtin-${i + 1}`, _type: "heroPhoto", src: p.src, alt: p.alt, order: i + 1 }));
      await tx.commit();
      rows = await listHero();
    }
    return (
      <div>
        {header}
        <HeroManager rows={rows.filter((r) => r.photo?.url || r.src).map((r) => ({ id: r._id, url: r.photo?.url ?? r.src!, alt: r.alt ?? "" }))} />
      </div>
    );
  } catch (error) {
    console.error("[admin] could not load hero photos:", error);
    return (
      <div>
        {header}
        <p className={ui.error}>The banner photos could not be loaded. Please reload the page.</p>
      </div>
    );
  }
}
