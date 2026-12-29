import { requireAdmin } from "@/lib/admin/data";
import { published, writeClient } from "@/lib/admin/sanity";
import PageHeader from "../PageHeader";
import { ui } from "../ui";
import CategoriesManager, { type CategoryRow } from "./CategoriesManager";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdmin();
  const header = (
    <PageHeader
      title="Categories"
      description="The groups your products are sorted into. Add, rename or delete them here."
      places={[{ label: "Products page", href: "/products" }]}
    />
  );

  let rows: CategoryRow[];
  try {
    rows = await writeClient().fetch<CategoryRow[]>(
      `*[_type == "category" && ${published} && defined(name)] | order(coalesce(order, 0) asc, name asc) {
        "id": _id, name, "slug": slug.current, "products": count(*[_type == "product" && category._ref == ^._id])
      }`,
    );
  } catch (error) {
    console.error("[admin] could not load categories:", error);
    return (
      <div>
        {header}
        <p className={ui.error}>The categories could not be loaded. Please reload the page.</p>
      </div>
    );
  }

  return (
    <div>
      {header}
      <CategoriesManager rows={rows} />
    </div>
  );
}
