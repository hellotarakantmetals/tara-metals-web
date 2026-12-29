import type { Metadata } from "next";
import { isAdmin } from "@/lib/admin/auth";
import AdminShell from "./AdminNav";

export const metadata: Metadata = {
  title: { absolute: "TARA METAL Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas-alt/60 text-fg">
      {(await isAdmin()) ? <AdminShell>{children}</AdminShell> : <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">{children}</div>}
    </div>
  );
}
