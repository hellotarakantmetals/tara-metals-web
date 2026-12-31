/**
 * One-time: copies the photos already uploaded in /admin from Sanity to Cloudinary.
 *
 *   npm run move-photos              shows what would be copied, changes nothing
 *   npm run move-photos -- --apply   copies them
 *
 * Needs SANITY_WRITE_TOKEN and the three CLOUDINARY_ keys in .env.local.
 * Nothing is deleted: each photo keeps its Sanity copy and gets the Cloudinary address next to it, so the website
 * works before, during and after. Safe to run again; photos already copied are skipped.
 */
import { registerHooks } from "node:module";
import { createClient } from "@sanity/client";

// "server-only" is a Next.js guard that doesn't exist outside it.
registerHooks({
  resolve: (name, context, next) => (name === "server-only" ? { url: "data:text/javascript,", shortCircuit: true } : next(name, context)),
});
const { uploadToCloudinary } = await import("../src/lib/admin/cloudinary.ts");
const { apiVersion, dataset, projectId } = await import("../src/sanity/env.ts");

const apply = process.argv.includes("--apply");
const needed = ["SANITY_WRITE_TOKEN", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
const missing = needed.filter((key) => !process.env[key]);
if (apply && missing.length) {
  console.error(`Not started. Missing in .env.local: ${missing.join(", ")}`);
  process.exit(1);
}

const client = createClient({ projectId, dataset, apiVersion, token: process.env.SANITY_WRITE_TOKEN, useCdn: false });

// Same dates as src/lib/content.ts: older photos were stand-ins that the website hides. A Cloudinary address
// would make them show again, so they are left alone.
const rows = await client.fetch(`{
  "products": *[_type == "product" && defined(photos)] {
    _id, "label": name, "photos": photos[!defined(cloudinary) && asset->_createdAt >= "2026-12-18"] { _key, "url": asset->url }
  },
  "single": *[!defined(photo.cloudinary) && defined(photo.asset) && (
    _type in ["heroPhoto", "sitePhoto"] || (_type == "galleryPhoto" && photo.asset->_createdAt >= "2026-12-28T12:15:00Z")
  )] { _id, "label": coalesce(caption, slot, alt, _type), "url": photo.asset->url }
}`);

const todo = [
  ...rows.products.flatMap((p) => p.photos.map((photo) => ({ id: p._id, label: p.label, url: photo.url, field: `photos[_key=="${photo._key}"].cloudinary` }))),
  ...rows.single.map((d) => ({ id: d._id, label: d.label, url: d.url, field: "photo.cloudinary" })),
];
console.log(`${todo.length} photo${todo.length === 1 ? "" : "s"} to copy to Cloudinary.`);

let failed = 0;
for (const [i, photo] of todo.entries()) {
  const line = `${i + 1}/${todo.length}  ${photo.label}`;
  if (!apply) {
    console.log(line);
    continue;
  }
  try {
    const res = await fetch(photo.url);
    if (!res.ok) throw new Error(`could not read it from Sanity (${res.status})`);
    const address = await uploadToCloudinary(await res.blob());
    await client.patch(photo.id).set({ [photo.field]: address }).commit();
    console.log(`${line}  copied`);
  } catch (error) {
    failed++;
    console.error(`${line}  FAILED: ${error instanceof Error ? error.message : error}`);
  }
}

if (!apply) console.log("\nNothing was changed. Run “npm run move-photos -- --apply” to copy them.");
else console.log(`\n${todo.length - failed} copied, ${failed} failed.${failed ? " Run it again to retry the failed ones." : ""}`);
process.exitCode = failed ? 1 : 0;
