import { getCategories, getMetals, requireAdmin } from "@/lib/admin/data";
import ProductForm, { emptyProduct } from "../../ProductForm";

export default async function NewProductPage() {
  await requireAdmin();
  const [categories, metals] = await Promise.all([getCategories(), getMetals()]);
  return <ProductForm initial={emptyProduct} categories={categories} metals={metals} />;
}
