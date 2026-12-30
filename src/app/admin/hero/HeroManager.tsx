"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "@/lib/toast";
import { CameraIcon, CheckIcon, TrashIcon } from "../AdminIcons";
import { api, uploadPhoto } from "../client";
import { ui } from "../ui";

type Row = { id: string; url: string; alt: string };

const small = `${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`;
const cdn = (url: string, w: number, h: number) => (url.startsWith("https://cdn.sanity.io") ? `${url}?w=${w}&h=${h}&fit=crop&auto=format` : url);

/** Reads a photo's size in the browser, to warn before uploading one that will look blurry or badly cropped. */
function photoSize(file: File): Promise<{ w: number; h: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ w: img.naturalWidth, h: img.naturalHeight });
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => resolve(null);
    img.src = URL.createObjectURL(file);
  });
}

/** A small copy of the real banner: burgundy band, photos on both sides, the heading in the middle. */
function BannerPreview({ photos }: { photos: string[] }) {
  const left = photos.filter((_, i) => i % 2 === 0).slice(0, 2);
  const right = photos.filter((_, i) => i % 2 === 1).slice(0, 2);
  const side = (list: string[], flip: boolean) => (
    <div className={`flex h-full min-w-0 items-center gap-1 overflow-hidden ${flip ? "flex-row-reverse" : ""}`}>
      {list.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src + i}
          src={cdn(src, 240, 300)}
          alt=""
          className="aspect-[3/4] shrink-0 rounded-md object-cover shadow-md"
          style={{ height: `${[88, 62, 44][i]}%`, opacity: [1, 0.9, 0.75][i] }}
        />
      ))}
    </div>
  );
  return (
    <div className="relative h-44 overflow-hidden rounded-xl bg-burgundy px-2 sm:h-48">
      <div className="grid h-full grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1fr)] items-center gap-1.5">
        {side(left, false)}
        <div className="text-center">
          <p className="font-display text-[13px] font-semibold leading-tight text-marigold">
            Brass, Copper
            <br />
            &amp; Kansa
          </p>
          <p className="mx-auto mt-1.5 w-max rounded-full bg-bone px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-burgundy">Shop →</p>
        </div>
        {side(right, true)}
      </div>
    </div>
  );
}

export default function HeroManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const notes: string[] = [];
    setBusy("upload");
    let added = 0;
    for (const [i, file] of Array.from(files).entries()) {
      const size = await photoSize(file);
      if (size) {
        if (size.w > size.h * 1.05) notes.push(`“${file.name}” is a wide (landscape) photo, so its sides will be cut off. Tall photos fit best.`);
        else if (size.h < 1000) notes.push(`“${file.name}” is small (${size.w} × ${size.h} px) and may look blurry on big screens.`);
      }
      try {
        const photo = await uploadPhoto(file);
        const res = await api("POST", "/api/admin/hero", { photo, alt: "", order: rows.length + i + 1 });
        if (!res.ok) throw new Error(res.error);
        added++;
      } catch (error) {
        notes.push(error instanceof Error ? error.message : `“${file.name}” could not be added.`);
      }
    }
    setBusy(null);
    setWarnings(notes);
    if (added) toast.success(`${added} ${added === 1 ? "photo" : "photos"} added. The home page shows ${added === 1 ? "it" : "them"} within a minute.`, "hero");
    else toast.error("The photos could not be added. See the note on this page.", "hero");
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  async function replace(row: Row, files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(row.id);
    const size = await photoSize(file);
    const notes: string[] = [];
    if (size && size.w > size.h * 1.05) notes.push(`“${file.name}” is a wide (landscape) photo, so its sides will be cut off. Tall photos fit best.`);
    else if (size && size.h < 1000) notes.push(`“${file.name}” is small (${size.w} × ${size.h} px) and may look blurry on big screens.`);
    try {
      const photo = await uploadPhoto(file);
      const res = await api("PUT", `/api/admin/hero/${row.id}`, { photo });
      if (!res.ok) throw new Error(res.error);
      toast.success("Photo replaced. The home page shows it within a minute.", "hero");
    } catch (error) {
      const text = error instanceof Error ? error.message : "The photo could not be replaced.";
      notes.push(text);
      toast.error(text, "hero");
    }
    setWarnings(notes);
    setBusy(null);
    router.refresh();
  }

  async function remove(row: Row) {
    if (!window.confirm("Remove this photo from the home page banner?")) return;
    setBusy(row.id);
    const res = await api("DELETE", `/api/admin/hero/${row.id}`);
    setBusy(null);
    if (!res.ok) return toast.error(res.error, "hero");
    toast.success("Photo removed from the banner", "hero");
    router.refresh();
  }


  async function saveAlt(row: Row, alt: string) {
    if (alt.trim() === row.alt) return;
    const res = await api("PUT", `/api/admin/hero/${row.id}`, { alt });
    if (!res.ok) return toast.error(res.error, "hero");
    toast.success("Photo description saved", "hero");
    router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-5">
        <div className={ui.card}>
          <h2 className="text-lg font-semibold text-burgundy">Photo guide, for a perfect fit</h2>
          <ul className="mt-3 space-y-2.5 text-[15px] text-burgundy/80">
            {[
              <>
                <b>Shape:</b> tall (portrait), 3 : 4. For example 1200 × 1600 px. Phone camera photos taken upright are already this shape.
              </>,
              <>
                <b>Size:</b> at least 1200 px wide. Bigger is fine, the website makes it smaller.
              </>,
              <>
                <b>Format:</b> JPG or PNG. Any size file is fine, it is reduced before upload.
              </>,
              <>
                <b>Keep the item in the middle.</b> On a computer the photo shows almost square, so a little of the top and bottom is cut off.
              </>,
              <>
                <b>No text or logos</b> on the photo; the heading sits in front of the photos.
              </>,
              <>
                <b>How many:</b> 6 to 10 photos look best. With fewer, they repeat.
              </>,
            ].map((line, i) => (
              <li key={i} className="flex gap-2">
                <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* Upload */}
        <div className={ui.card}>
          <h2 className="text-xl font-semibold text-burgundy">Add photos</h2>
          <p className={ui.hint}>You can pick several photos at once. New photos go to the end of the list.</p>
          <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" id="hero-upload" onChange={(e) => add(e.target.files)} />
          <label htmlFor="hero-upload" className={`${ui.btn} mt-4 w-full cursor-pointer sm:w-auto ${busy === "upload" ? "pointer-events-none opacity-60" : ""}`}>
            <CameraIcon className="h-5 w-5" /> {busy === "upload" ? "Uploading…" : "Upload photos"}
          </label>
        </div>

        {warnings.length > 0 && (
          <ul className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-3 text-[15px] text-amber-900">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}

        {/* Current photos */}
        <div className={ui.card}>
          <h2 className="text-xl font-semibold text-burgundy">Banner photos ({rows.length})</h2>
          {rows.length === 0 ? (
            <p className={ui.hint}>No photos yet. Upload some above; until then the website shows its built-in photos.</p>
          ) : (
            <>
              <p className={ui.hint}>Use Replace to swap a photo, or Remove to take it out.</p>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((row, i) => (
                  <li key={row.id} className="overflow-hidden rounded-xl border border-burgundy/15 bg-bone">
                    <div className="flex gap-2 p-2">
                      <figure className="flex-[3]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cdn(row.url, 300, 400)} alt="" className="aspect-[3/4] w-full rounded-lg object-cover" />
                        <figcaption className="mt-1 text-center text-xs text-burgundy/70">On a phone</figcaption>
                      </figure>
                      <figure className="flex-[4] self-start">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cdn(row.url, 400, 400)} alt="" className="aspect-square w-full rounded-lg object-cover" />
                        <figcaption className="mt-1 text-center text-xs text-burgundy/70">On a computer</figcaption>
                      </figure>
                    </div>
                    <div className="space-y-2 border-t border-burgundy/15 p-3">
                      <label className="block">
                        <span className="text-sm font-semibold text-burgundy">What the photo shows</span>
                        <input
                          defaultValue={row.alt}
                          maxLength={160}
                          placeholder="e.g. Brass Ganesha idol with marigolds"
                          onBlur={(e) => saveAlt(row, e.target.value)}
                          className={`${ui.input} mt-1 !py-2 !text-[15px]`}
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-1.5 [&>*]:justify-center">
                        <label className={`${small} cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}>
                          <CameraIcon className="h-4 w-4" /> {busy === row.id ? "…" : "Replace"}
                          <input type="file" accept="image/*" className="sr-only" onChange={(e) => replace(row, e.target.files)} />
                        </label>
                        <button
                          type="button"
                          onClick={() => remove(row)}
                          disabled={!!busy}
                          className={`${small} !text-red-700 hover:!border-red-600/50 hover:!bg-red-600/10`}
                        >
                          <TrashIcon className="h-4 w-4" /> {busy === row.id ? "…" : "Remove"}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <aside className="space-y-5">
        <div className={ui.card}>
          <h2 className="text-lg font-semibold text-burgundy">Where these photos show</h2>
          <p className={ui.hint}>The top of your home page. The photos float in from the back on both sides of the heading.</p>
          <div className="mt-3">
            <BannerPreview photos={rows.map((r) => r.url)} />
          </div>
        </div>

      </aside>
    </div>
  );
}
