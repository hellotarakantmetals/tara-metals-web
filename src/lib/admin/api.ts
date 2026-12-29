import "server-only";
import { NextResponse } from "next/server";
import { adminConfigured, isAdmin } from "./auth";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Returns an error response when the caller isn't a logged-in admin, otherwise null. Always `await` it. */
export async function deny() {
  if (!adminConfigured()) return fail("The admin isn't switched on yet. Ask your developer to finish the setup.", 503);
  if (!(await isAdmin())) return fail("Your login has expired. Please log in again.", 401);
  return null;
}

/** Plain-language message for a failed Sanity call. */
export function sanityMessage(error: unknown) {
  const status = (error as { statusCode?: number })?.statusCode;
  if (status === 401 || status === 403) {
    return "The website's connection key was refused. Ask your developer to check the Sanity key.";
  }
  if (status === 404) return "That item no longer exists. Please reload the page.";
  console.error("[admin] Sanity request failed:", error);
  return "Something went wrong while saving. Please try again.";
}
