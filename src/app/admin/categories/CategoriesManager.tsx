"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckIcon, PencilIcon, PlusIcon, TrashIcon } from "../AdminIcons";
import { api } from "../client";
import { ui } from "../ui";

export type CategoryRow = { id: string; name: string; slug: string | null; products: number };

const small = `${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`;

export default function CategoriesManager({ rows }: { rows: CategoryRow[] }) {
  const router = useRouter();
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function add(e: FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (rows.some((r) => r.name.toLowerCase() === name.toLowerCase())) return setMessage({ ok: false, text: `“${name}” already exists.` });
    setBusy("new");
    const res = await api("POST", "/api/admin/categories", { name });
    setBusy(null);
    if (!res.ok) return setMessage({ ok: false, text: res.error });
    setNewName("");
    setMessage({ ok: true, text: `Added “${name}”.` });
    router.refresh();
  }

  async function rename(row: CategoryRow) {
    const name = editName.trim();
    if (!name || name === row.name) return setEditing(null);
    setBusy(row.id);
    const res = await api("PUT", `/api/admin/categories/${row.id}`, { name });
    setBusy(null);
    if (!res.ok) return setMessage({ ok: false, text: res.error });
    setEditing(null);
    setMessage({ ok: true, text: `Renamed to “${name}”.` });
    router.refresh();
  }

  async function remove(row: CategoryRow) {
    if (!window.confirm(`Delete the category “${row.name}”? This can't be undone.`)) return;
    setBusy(row.id);
    const res = await api("DELETE", `/api/admin/categories/${row.id}`);
    setBusy(null);
    if (!res.ok) return setMessage({ ok: false, text: res.error });
    setMessage({ ok: true, text: `Deleted “${row.name}”.` });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className={`${ui.card} flex flex-wrap items-end gap-3`}>
        <div className="min-w-0 flex-1 basis-64">
          <label htmlFor="new-category" className={ui.label}>
            New category
          </label>
          <input id="new-category" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={80} placeholder="e.g. Copper Lotas" className={ui.input} />
        </div>
        <button type="submit" disabled={busy === "new" || !newName.trim()} className={ui.btn}>
          <PlusIcon className="h-5 w-5" /> {busy === "new" ? "Adding…" : "Add category"}
        </button>
      </form>

      {message && (
        <p role="status" className={message.ok ? ui.success : ui.error}>
          {message.text}
        </p>
      )}

      <p className="text-sm text-fg/60">{rows.length} categories</p>
      <ul className="overflow-hidden rounded-2xl border border-fg/10 bg-white">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-fg/10 p-4 last:border-b-0">
            {editing === row.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  rename(row);
                }}
                className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
              >
                <label htmlFor={`name-${row.id}`} className="sr-only">
                  Category name
                </label>
                <input
                  id={`name-${row.id}`}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                  maxLength={80}
                  autoFocus
                  className={`${ui.input} min-w-0 flex-1 basis-56`}
                />
                <button type="submit" disabled={busy === row.id} className={small}>
                  <CheckIcon className="h-4 w-4" /> {busy === row.id ? "…" : "Save"}
                </button>
                <button type="button" onClick={() => setEditing(null)} className={small}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-fg">{row.name}</p>
                  <p className="text-sm text-fg/60">
                    {row.products} {row.products === 1 ? "product" : "products"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(row.id);
                      setEditName(row.name);
                      setMessage(null);
                    }}
                    className={small}
                  >
                    <PencilIcon className="h-4 w-4" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(row)}
                    disabled={busy === row.id}
                    title={row.products > 0 ? "Move its products to another category first" : undefined}
                    className={`${small} !text-red-700 hover:!border-red-300 hover:!bg-red-50`}
                  >
                    <TrashIcon className="h-4 w-4" /> {busy === row.id ? "…" : "Delete"}
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
