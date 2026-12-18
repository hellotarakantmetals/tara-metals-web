"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./client";
import { ui } from "./ui";

/** Hide / Show button on a product row. */
export default function ToggleVisible({ id, visible }: { id: string; visible: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const res = await api("PUT", `/api/admin/products/${id}`, { visible: !visible });
    if (!res.ok) window.alert(res.error);
    setBusy(false);
    router.refresh();
  }

  return (
    <button type="button" onClick={toggle} disabled={busy} className={ui.btn2}>
      {busy ? "…" : visible ? "Hide" : "Show"}
    </button>
  );
}
