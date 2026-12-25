"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CopyIcon, EyeIcon, EyeOffIcon, TrashIcon } from "./AdminIcons";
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
    <button type="button" onClick={toggle} disabled={busy} className={`${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`}>
      {visible ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
      {busy ? "…" : visible ? "Hide" : "Show"}
    </button>
  );
}

const small = `${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`;

/** Duplicate button: makes a hidden copy and opens it for editing. */
export function DuplicateProduct({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function duplicate() {
    setBusy(true);
    const res = await api<{ id: string }>("POST", `/api/admin/products/${id}`);
    setBusy(false);
    if (!res.ok) return window.alert(res.error);
    router.push(`/admin/products/${res.data.id}`);
  }

  return (
    <button type="button" onClick={duplicate} disabled={busy} className={small}>
      <CopyIcon className="h-4 w-4" /> {busy ? "…" : "Duplicate"}
    </button>
  );
}

/** Delete button: asks first, then removes the product for good. */
export function DeleteProduct({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete "${name}"? This can't be undone. (Use Hide if you may need it again.)`)) return;
    setBusy(true);
    const res = await api("DELETE", `/api/admin/products/${id}`);
    setBusy(false);
    if (!res.ok) return window.alert(res.error);
    router.refresh();
  }

  return (
    <button type="button" onClick={remove} disabled={busy} className={`${small} !text-red-700 hover:!border-red-300 hover:!bg-red-50`}>
      <TrashIcon className="h-4 w-4" /> {busy ? "…" : "Delete"}
    </button>
  );
}
