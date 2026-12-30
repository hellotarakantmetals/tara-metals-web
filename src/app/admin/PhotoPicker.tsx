"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";
import { CameraIcon, DownloadIcon } from "./AdminIcons";
import { downloadUrl, thumb, uploadPhoto, type PhotoRef } from "./client";
import { ui } from "./ui";

/** The photos here are part of a form, so nothing on the website changes until it is saved. */
const SAVE_NOTE = "Press Save to update your website.";

/** Add, remove and reorder photos. The first photo is the main one. */
export default function PhotoPicker({
  photos,
  onChange,
  onBusyChange,
  multiple = true,
  addLabel,
  downloadName,
}: {
  photos: PhotoRef[];
  onChange: (photos: PhotoRef[]) => void;
  onBusyChange?: (busy: boolean) => void;
  multiple?: boolean;
  addLabel?: string;
  /** Shows download buttons; the saved files are named after this. */
  downloadName?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  // The latest list, so photos that finish uploading one after another don't overwrite each other.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, multiple ? 12 : 1);
    setErrors([]);
    setUploading((n) => n + list.length);
    onBusyChange?.(true);
    let pending = list.length;
    let added = 0;
    let failed = "";
    await Promise.all(
      list.map(async (file) => {
        try {
          const photo = await uploadPhoto(file);
          if (multiple && latest.current.some((x) => x.assetId === photo.assetId)) {
            toast.info("That photo is already added", "photo");
            return;
          }
          const next = multiple ? [...latest.current, photo] : [photo];
          latest.current = next;
          onChange(next);
          added++;
        } catch (e) {
          failed = e instanceof Error ? e.message : "The photo could not be uploaded.";
          setErrors((all) => [...all, failed]);
        } finally {
          pending--;
          setUploading((n) => n - 1);
          if (pending === 0) onBusyChange?.(false);
        }
      }),
    );
    if (input.current) input.current.value = "";
    if (added) toast.success(`${added} ${added === 1 ? "photo" : "photos"} added. ${SAVE_NOTE}`, "photo");
    if (failed) toast.error(failed, "photo-failed");
  }

  const makeMain = (i: number) => {
    onChange([photos[i], ...photos.filter((_, j) => j !== i)]);
    toast.success(`Main photo changed. ${SAVE_NOTE}`, "photo");
  };
  const remove = (i: number) => {
    onChange(photos.filter((_, j) => j !== i));
    toast.success(`Photo removed. ${SAVE_NOTE}`, "photo");
  };
  const hasPhotos = photos.length > 0;
  const [downloading, setDownloading] = useState(false);

  /** Each photo gets its own hidden frame, so the downloads don't cancel each other and the page keeps its unsaved changes. */
  function downloadAll() {
    setDownloading(true);
    toast.info(`Downloading ${photos.length} photos…`, "photo");
    photos.forEach((p, i) => {
      const frame = document.createElement("iframe");
      frame.hidden = true;
      frame.src = downloadUrl(p.url, downloadName ?? "", i + 1);
      document.body.append(frame);
      setTimeout(() => frame.remove(), 60_000);
    });
    setTimeout(() => setDownloading(false), 4000);
  }

  return (
    <div>
      {hasPhotos && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((p, i) => (
            <li key={p.assetId} className="overflow-hidden rounded-xl border border-burgundy/20 bg-bone">
              <div className="relative aspect-square bg-burgundy/[0.06]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(p.url, 400)} alt="" className="h-full w-full object-cover" />
                {i === 0 && multiple && (
                  <span className="absolute left-2 top-2 rounded-full bg-burgundy px-2.5 py-1 text-xs font-semibold text-bone">Main photo</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1 p-1.5">
                {multiple && i !== 0 && (
                  <button type="button" onClick={() => makeMain(i)} className="min-h-[40px] flex-auto rounded-lg px-1 text-sm font-semibold text-burgundy hover:bg-burgundy/10">
                    Make main
                  </button>
                )}
                {downloadName !== undefined && (
                  <a
                    href={downloadUrl(p.url, downloadName, i + 1)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Download photo ${i + 1}`}
                    data-toast={`Downloading photo ${i + 1}…`}
                    className="inline-flex min-h-[40px] flex-auto items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-burgundy hover:bg-burgundy/10"
                  >
                    <DownloadIcon className="h-4 w-4" /> Download
                  </a>
                )}
                <button type="button" onClick={() => remove(i)} className="min-h-[40px] flex-auto rounded-lg px-1 text-sm font-semibold text-red-800 hover:bg-red-600/10">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input ref={input} type="file" accept="image/*" multiple={multiple} className="sr-only" id="photo-input" onChange={(e) => add(e.target.files)} />
      {hasPhotos ? (
        <label htmlFor="photo-input" className={`${ui.btn2} w-full cursor-pointer border-dashed py-4 ${uploading ? "pointer-events-none opacity-60" : ""}`}>
          {uploading ? `Uploading ${uploading} photo${uploading > 1 ? "s" : ""}…` : addLabel ?? (multiple ? "Add more photos" : "Change photo")}
        </label>
      ) : (
        <label
          htmlFor="photo-input"
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-burgundy/30 bg-burgundy/[0.03] px-4 py-10 text-center text-burgundy transition hover:border-burgundy/60 hover:bg-burgundy/[0.06] ${uploading ? "pointer-events-none opacity-60" : ""}`}
        >
          <CameraIcon className="h-9 w-9" />
          <span className="text-base font-semibold">
            {uploading ? `Uploading ${uploading} photo${uploading > 1 ? "s" : ""}…` : addLabel ?? (multiple ? "Tap to add photos" : "Tap to add a photo")}
          </span>
          {!uploading && <span className="text-sm text-burgundy/70">From your phone or computer. Big photos are made smaller automatically.</span>}
        </label>
      )}
      {downloadName !== undefined && photos.length > 1 && (
        <div className="mt-3">
          <button type="button" onClick={downloadAll} disabled={downloading} className={`${ui.btn2} w-full`}>
            <DownloadIcon className="h-5 w-5" /> {downloading ? "Downloading…" : `Download all ${photos.length} photos`}
          </button>
          {downloading && (
            <p className={ui.hint} role="status">
              If your browser asks, allow it to download multiple files.
            </p>
          )}
        </div>
      )}
      {errors.map((e, i) => (
        <p key={i} className={`${ui.error} mt-2`}>
          {e}
        </p>
      ))}
    </div>
  );
}
