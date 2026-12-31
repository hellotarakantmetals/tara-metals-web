/**
 * Addresses of uploaded photos. New uploads are kept in Cloudinary; photos uploaded before that are in Sanity.
 * Both make smaller copies on their own servers, but each wants the size written its own way.
 */
const SANITY = "https://cdn.sanity.io/";
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

/** True for photos uploaded in the admin, false for the website's own files and stock photos. */
export const isUploadedPhoto = (url: string) => url.startsWith(SANITY) || CLOUDINARY.test(url);

const cloudinary = (url: string, change: string) => url.replace(CLOUDINARY, `$1${change}/$2`);

/** A copy no wider than `w`. With `h` as well, the photo is cropped to exactly that shape. */
export function resized(url: string, w: number, h?: number) {
  if (url.endsWith(".svg")) return url;
  if (CLOUDINARY.test(url)) return cloudinary(url, `f_auto,q_auto,${h ? `c_fill,w_${w},h_${h}` : `c_limit,w_${w}`}`);
  if (url.startsWith(SANITY)) return `${url}?w=${w}${h ? `&h=${h}&fit=crop` : "&fit=max"}&auto=format`;
  return url;
}

/** An address that saves the photo as a file called `name` (no extension) instead of opening it. */
export function asDownload(url: string, name: string) {
  const type = url.match(/\.([a-z0-9]+)$/i)?.[1] ?? "jpg";
  // Cloudinary may send a compressed WebP unless the photo's own type is asked for.
  if (CLOUDINARY.test(url)) return cloudinary(url, `fl_attachment:${name},f_${type}`);
  return `${url}?dl=${name}.${type}`;
}
