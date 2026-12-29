import { listFaqs, requireAdmin } from "@/lib/admin/data";
import { ui } from "../ui";
import SimpleManager from "../SimpleManager";

export default async function FaqsPage() {
  await requireAdmin();
  try {
    return <SimpleManager kind="faqs" items={await listFaqs()} />;
  } catch (error) {
    console.error("[admin] could not load faqs:", error);
    return <p className={ui.error}>This list could not be loaded. Please reload the page. If it keeps happening, ask your developer to check the Sanity key.</p>;
  }
}
