"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/lib/toast";
import { resized } from "@/lib/photo-url";
import type { SlotGroup } from "@/lib/site-photo-slots";
import { PLACEHOLDER } from "@/lib/site-photo-slots";
import { CameraIcon, TrashIcon } from "../AdminIcons";
import { api, uploadPhoto } from "../client";
import { ui } from "../ui";

const small = `${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm justify-center`;
const shapeClass = { square: "aspect-square", tall: "aspect-[9/16]", wide: "aspect-[16/10]", round: "aspect-square rounded-full" };

export default function PhotosManager({ groups, urls, texts }: { groups: SlotGroup[]; urls: Record<string, string>; texts: Record<string, string> }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  function fail(text: string) {
    setError(text);
    toast.error(text, "photos");
  }

  async function replace(slot: string, files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(slot);
    setError("");
    try {
      const photo = await uploadPhoto(file);
      const res = await api("PUT", "/api/admin/site-photos", { slot, assetId: photo.assetId });
      if (!res.ok) return fail(res.error);
      toast.success("Photo saved. The website shows it within a minute.", "photos");
      router.refresh();
    } catch (e) {
      fail(e instanceof Error ? e.message : "The photo could not be uploaded.");
    } finally {
      setBusy("");
    }
  }

  async function remove(slot: string) {
    if (!window.confirm("Remove this photo? The website will show “Photo coming soon” here.")) return;
    setBusy(slot);
    setError("");
    const res = await api("DELETE", `/api/admin/site-photos?slot=${encodeURIComponent(slot)}`);
    setBusy("");
    if (!res.ok) return fail(res.error);
    toast.success("Photo removed", "photos");
    router.refresh();
  }

  async function saveText(key: string, value: string, before: string) {
    if (value.trim() === before) return;
    setError("");
    const res = await api("PATCH", "/api/admin/site-photos", { key, value });
    if (!res.ok) return fail(res.error);
    setSaved(key);
    toast.success("Heading saved. The website shows it within a minute.", "photos");
    router.refresh();
  }
  const [saved, setSaved] = useState("");

  return (
    <div className="space-y-8">
      {error && <p className={ui.error}>{error}</p>}
      {groups.map((g) => (
        <section key={g.title} className={ui.card}>
          <h2 className="font-display text-xl font-semibold">{g.title}</h2>
          <p className={ui.hint}>
            Shows on: {g.where}.{g.size && <> Best photo size: {g.size}, JPG or PNG.</>}
          </p>
          {g.texts && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {g.texts.map((t) => {
                const current = texts[t.key] ?? t.default;
                return (
                  <label key={t.key} className="block">
                    <span className={ui.label}>
                      {t.label} {saved === t.key && <span className="font-normal text-green-700">✓ Saved</span>}
                    </span>
                    <input
                      key={current}
                      defaultValue={current}
                      maxLength={200}
                      className={ui.input}
                      onBlur={(e) => saveText(t.key, e.target.value, current)}
                    />
                  </label>
                );
              })}
            </div>
          )}
          {g.slots.length > 0 && <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {g.slots.map((s) => {
              const url = urls[s.id];
              return (
                <div key={s.id} className="flex flex-col gap-2">
                  <div className={`relative overflow-hidden border border-burgundy/15 bg-bone ${shapeClass[s.shape]}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url ? resized(url, 600) : PLACEHOLDER} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                  <p className="text-sm font-semibold">{s.label}</p>
                  <div className={`grid gap-1.5 ${url ? "grid-cols-2" : "grid-cols-1"}`}>
                    <label className={`${small} cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}>
                      <CameraIcon className="h-4 w-4" /> {busy === s.id ? "…" : url ? "Replace" : "Upload"}
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => replace(s.id, e.target.files)} />
                    </label>
                    {url && (
                      <button type="button" disabled={!!busy} onClick={() => remove(s.id)} className={`${small} !text-red-700`}>
                        <TrashIcon className="h-4 w-4" /> Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>}
        </section>
      ))}
    </div>
  );
}
