// The project ID and dataset name are public values (they appear in every image URL), so defaults are safe here.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dd7w0jds";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2024-01-01";

/** Created by the Import tool once the existing catalogue has been copied into Sanity. Until then the site reads src/data/*.json. */
export const IMPORT_MARKER_ID = "content-import-done";
