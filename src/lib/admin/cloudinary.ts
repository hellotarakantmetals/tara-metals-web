import "server-only";
import crypto from "node:crypto";

/** Every photo goes in this folder of the Cloudinary account. */
const FOLDER = "tara-metals";

const settings = () => ({
  cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
  apiSecret: process.env.CLOUDINARY_API_SECRET?.trim(),
});

/** Its message is written for the shop owner, so it can be shown on the admin screen as it is. */
export class CloudinaryError extends Error {}

/** Photos go to Cloudinary once its keys are set. Until then uploads keep going to Sanity. */
export const usesCloudinary = () => Object.values(settings()).some(Boolean);

/** Saves a photo in Cloudinary and returns its address. The secret stays on the server. */
export async function uploadToCloudinary(photo: Blob): Promise<string> {
  const { cloudName, apiKey, apiSecret } = settings();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new CloudinaryError("The photo storage isn't fully set up. Ask your developer to check the Cloudinary keys.");
  }

  // Named after its contents, so uploading the same photo again gives back the one already there.
  const hash = crypto.createHash("sha256").update(Buffer.from(await photo.arrayBuffer())).digest("hex").slice(0, 32);
  const params: Record<string, string> = {
    folder: FOLDER,
    overwrite: "false",
    public_id: hash,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  // Cloudinary's signature: the settings in alphabetical order, then the secret, hashed.
  const toSign = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");

  const form = new FormData();
  for (const [key, value] of Object.entries(params)) form.append(key, value);
  form.append("api_key", apiKey);
  form.append("signature", crypto.createHash("sha1").update(toSign + apiSecret).digest("hex"));
  form.append("file", photo, "photo");

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, { method: "POST", body: form });
  const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !data.secure_url) {
    console.error(`[admin] Cloudinary refused a photo (${res.status}):`, data.error?.message);
    throw new CloudinaryError(
      res.status === 401 || res.status === 403
        ? "The photo storage key was refused. Ask your developer to check the Cloudinary keys."
        : "The photo could not be saved. Please try again.",
    );
  }
  return data.secure_url;
}
