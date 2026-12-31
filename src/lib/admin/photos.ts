import "server-only";

/**
 * How a photo is stored on a Sanity document:
 *   in Cloudinary   { _type: "image", cloudinary: "https://res.cloudinary.com/…" }
 *   in Sanity       { _type: "image", asset: { _ref: "image-…" } }   (uploaded before Cloudinary was added)
 * Photos copied across by scripts/move-photos-to-cloudinary.mjs have both; the Cloudinary one is used.
 */
const SANITY_ID = /^image-[A-Za-z0-9]+-\d+x\d+-[a-z0-9]+$/;
const CLOUDINARY_URL = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\/v\d+\/[A-Za-z0-9_/-]+\.[a-z0-9]+$/;

/** The photo id sent by an admin screen → the value to store, or null when it isn't one of our photos. */
export function photoValue(id: unknown) {
  if (typeof id !== "string") return null;
  if (CLOUDINARY_URL.test(id)) return { _type: "image", cloudinary: id };
  if (SANITY_ID.test(id)) return { _type: "image", asset: { _type: "reference", _ref: id } };
  return null;
}

/** Query part for one photo, in the shape the admin screens use. A Cloudinary photo's id is its address. */
export const photoProjection = (field: string) =>
  `"photo": select(defined(${field}.cloudinary) => { "assetId": ${field}.cloudinary, "url": ${field}.cloudinary }, ${field}.asset->{ "assetId": _id, url })`;
