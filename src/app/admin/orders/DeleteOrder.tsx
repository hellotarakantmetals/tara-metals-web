"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/lib/toast";
import { TrashIcon } from "../AdminIcons";
import { api } from "../client";
import { ui } from "../ui";

/** Delete button on an order row: asks first, then removes the order record for good. */
export default function DeleteOrder({ id, number }: { id: string; number: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete order ${number}? This can't be undone, and the buyer won't see it in their account any more.`)) return;
    setBusy(true);
    const res = await api("DELETE", `/api/admin/orders/${id}`);
    setBusy(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(`Order ${number} deleted`);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={busy}
      aria-label={`Delete order ${number}`}
      className={`${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm !text-red-700 hover:!border-red-600/50 hover:!bg-red-600/10`}
    >
      <TrashIcon className="h-4 w-4" /> {busy ? "…" : "Delete"}
    </button>
  );
}
