import "server-only";
import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";

/** Sanity client that can write. Only ever used on the server: the token never reaches the browser. */
export function writeClient() {
  // SANITY_API_HOST only exists so the admin can be tested against a fake Sanity on this computer.
  const testHost = process.env.SANITY_API_HOST;
  return createClient({
    projectId,
    dataset,
    apiVersion,
    token: process.env.SANITY_WRITE_TOKEN,
    useCdn: false,
    ...(testHost ? { apiHost: testHost, useProjectHostname: false } : {}),
  });
}

/** Drafts are Studio-only; the admin works on the published documents the website reads. */
export const published = `!(_id in path("drafts.**"))`;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${crypto.randomBytes(3).toString("hex")}`;

/** After any change: make the public pages rebuild so visitors see it straight away. */
export function refreshWebsite() {
  revalidateTag("sanity", { expire: 0 });
  revalidatePath("/", "layout");
}

export type PhotoRef = { assetId: string; url: string };

/** Sanity image document → the shape the admin screens use. */
export const photoProjection = (field: string) => `"photo": ${field}.asset->{ "assetId": _id, url }`;
