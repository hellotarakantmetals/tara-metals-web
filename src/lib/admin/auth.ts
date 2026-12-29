import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

/**
 * Login for the shop-owner admin (/admin). One shared password, kept in the ADMIN_PASSWORD
 * environment variable. A successful login sets a signed cookie that lasts 30 days.
 */
export const SESSION_COOKIE = "tm_admin";
const SESSION_DAYS = 30;

/** Admin needs both a password to log in and a Sanity token to save changes. */
export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.SANITY_WRITE_TOKEN);
}

const sign = (value: string) =>
  crypto
    .createHmac("sha256", `${process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || ""}|tm-admin-v1`)
    .update(value)
    .digest("base64url");

const digest = (value: string) => crypto.createHash("sha256").update(value).digest();

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return crypto.timingSafeEqual(digest(input), digest(expected));
}

export function createSession() {
  const expires = String(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  return { value: `${expires}.${sign(expires)}`, maxAge: SESSION_DAYS * 24 * 60 * 60 };
}

function sessionIsValid(token: string | undefined) {
  if (!token || !adminConfigured()) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  const expected = sign(expires);
  return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

/** True when the request carries a valid admin login cookie. Always `await` it: an un-awaited promise counts as true. */
export async function isAdmin() {
  return sessionIsValid((await cookies()).get(SESSION_COOKIE)?.value);
}
