/** Browser-side helpers for the admin screens. */
import { toast } from "@/lib/toast";

export type PhotoRef = { assetId: string; url: string };

/** Goes to the login page, which then says why. */
export function loginExpired() {
  const text = "Your login has expired. Please log in again.";
  toast.afterReload("error", text);
  window.location.href = "/admin/login";
  return text;
}

export async function api<T = Record<string, unknown>>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  body?: unknown,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    // A 401 means the login has expired, except on the login form itself, where it means a wrong password.
    if (res.status === 401 && url !== "/api/admin/login") {
      return { ok: false, error: loginExpired() };
    }
    if (!res.ok) return { ok: false, error: data.error || "Something went wrong. Please try again." };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Could not connect. Please check your internet and try again." };
  }
}

/** Phone photos are 4–10 MB; shrink them to a size that is sharp on the website and quick to send. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fff"; // photos with a transparent background would otherwise turn black
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
      if (blob) return blob;
    }
  } catch {
    // Falls through: send the original if it is small enough.
  }
  if (file.size > 4_000_000) throw new Error("That photo is too big and could not be made smaller. Please try another.");
  return file;
}

export async function uploadPhoto(file: File): Promise<PhotoRef> {
  if (!file.type.startsWith("image/")) throw new Error(`“${file.name}” is not a photo.`);
  const blob = await shrink(file);
  const form = new FormData();
  form.append("file", blob, file.name.replace(/\.[^.]+$/, "") + ".jpg");
  let res: Response;
  try {
    res = await fetch("/api/admin/upload", { method: "POST", body: form });
  } catch {
    throw new Error("Could not connect. Please check your internet and try again.");
  }
  if (res.status === 401) {
    throw new Error(loginExpired());
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "The photo could not be uploaded.");
  return { assetId: data.assetId, url: data.url };
}

/**
 * A link that saves the stored photo to the computer or phone, named after the product ("param-jyoti-1.jpg").
 * Sanity sends it as a download when "dl" is in the address; the HTML download attribute doesn't work across websites.
 */
export function downloadUrl(url: string, name: string, position: number) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "product";
  const type = url.match(/\.([a-z0-9]+)$/i)?.[1] ?? "jpg";
  return `${url}?dl=${base}-${position}.${type}`;
}

/** A small preview URL for a stored photo (Sanity resizes on its servers). */
export const thumb = (url: string, size = 300) => (url.endsWith(".svg") || url.startsWith("/") ? url : `${url}?w=${size}&h=${size}&fit=crop&auto=format`);
