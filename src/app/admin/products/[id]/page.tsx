import { notFound } from "next/navigation";
import { getCategories, getMetals, getProduct, productPath, requireAdmin } from "@/lib/admin/data";
import { idMatchesKind } from "@/lib/admin/kinds";
import ProductForm from "../../ProductForm";

export default async function EditProductPage(props: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const params = await props.params;
  if (!idMatchesKind("products", params.id)) notFound();
  const [product, categories, metals] = await Promise.all([getProduct(params.id), getCategories(), getMetals()]);
  if (!product) notFound();

  return (
    <ProductForm
      id={product._id}
      categories={categories}
      metals={metals}
      viewHref={productPath(product)}
      initial={{
        name: product.name ?? "",
        categoryId: product.categoryId ?? "",
        photos: (product.photos ?? []).filter((p) => p.assetId && p.url).map(({ assetId, url }) => ({ assetId, url })),
        metal: product.metal ?? "",
        sku: product.sku ?? "",
        sizes: product.sizes ?? "",
        unit: product.unit ?? "",
        moq: product.moq ? String(product.moq) : "",
        piecesPerBox: product.piecesPerBox ? String(product.piecesPerBox) : "",
        color: product.color ?? "",
        finish: product.finish ?? "",
        description: product.description ?? "",
        uses: (product.uses ?? []).join(", "),
        inStock: product.inStock !== false,
        featured: product.featured === true,
        visible: product.visible !== false,
      }}
    />
  );
}
