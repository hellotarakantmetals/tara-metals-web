import Link from "next/link";
import { requireAdmin } from "@/lib/admin/data";
import UploadSheet from "../../UploadSheet";

export default async function UploadProductsPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin" className="text-[15px] font-semibold text-burgundy">
        ← All products
      </Link>
      <h1 className="mt-2 text-[1.9rem] leading-tight sm:text-4xl">Upload products from Excel</h1>
      <p className="mb-6 mt-2 text-[15px] text-burgundy/70">
        Add many products at once from your products sheet. Products already on the website are matched by name and updated; their photos are kept.
        Nothing is saved until you press Save.
      </p>
      <UploadSheet />
    </div>
  );
}
