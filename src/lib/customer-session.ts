import "server-only";
import { cookies } from "next/headers";
import { adminAuth, firebaseAdminConfigured } from "./firebase/admin";

/** Buyers' login: Firebase signs them in, then the server swaps that for its own session cookie (14 days). */
export const CUSTOMER_COOKIE = "tm_session";
export const SESSION_MS = 14 * 24 * 60 * 60 * 1000;

export type Customer = { uid: string; phone: string; email: string; name: string };

/** The logged-in buyer, or null. */
export async function getCustomer(): Promise<Customer | null> {
  const cookie = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!cookie || !firebaseAdminConfigured()) return null;
  try {
    const t = await adminAuth().verifySessionCookie(cookie, true);
    return { uid: t.uid, phone: t.phone_number ?? "", email: t.email ?? "", name: (t.name as string | undefined) ?? "" };
  } catch {
    return null;
  }
}
