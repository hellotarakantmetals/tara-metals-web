import { NextRequest, NextResponse } from "next/server";
import { CUSTOMER_COOKIE, SESSION_MS } from "@/lib/customer-session";
import { adminAuth, firebaseAdminConfigured } from "@/lib/firebase/admin";

const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };

/** After Firebase signs a buyer in (Google or phone OTP), the browser sends its ID token here to get a session cookie. */
export async function POST(req: NextRequest) {
  if (!firebaseAdminConfigured()) return NextResponse.json({ error: "Login isn't set up yet." }, { status: 503 });
  const { idToken } = ((await req.json().catch(() => ({}))) ?? {}) as { idToken?: unknown };
  if (typeof idToken !== "string" || !idToken) return NextResponse.json({ error: "Please log in again." }, { status: 400 });
  try {
    const token = await adminAuth().verifyIdToken(idToken, true);
    // Only a fresh sign-in can start a session, so an old leaked token can't be swapped for one.
    if (Date.now() / 1000 - token.auth_time > 5 * 60) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
    const session = await adminAuth().createSessionCookie(idToken, { expiresIn: SESSION_MS });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE, session, { ...cookieOptions, maxAge: SESSION_MS / 1000 });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 401 });
  }
}

/** Log out. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CUSTOMER_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
}
