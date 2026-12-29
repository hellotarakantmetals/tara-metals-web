import { NextRequest, NextResponse } from "next/server";
import { adminConfigured, createSession, passwordMatches, SESSION_COOKIE } from "@/lib/admin/auth";
import { fail } from "@/lib/admin/api";

/**
 * Wrong passwords per visitor. Kept in memory, so each running copy of the website counts on its own and a restart
 * clears it: it slows guessing down a lot, but a long password is still what protects the admin.
 */
const MAX_WRONG = 10;
const WINDOW_MS = 15 * 60 * 1000;
const wrong = new Map<string, { count: number; until: number }>();

function visitor(req: NextRequest) {
  return req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

export async function POST(req: NextRequest) {
  if (!adminConfigured()) return fail("The admin isn't switched on yet. Ask your developer to finish the setup.", 503);
  const now = Date.now();
  for (const [ip, w] of wrong) if (w.until < now) wrong.delete(ip);
  const ip = visitor(req);
  const tries = wrong.get(ip) ?? { count: 0, until: now + WINDOW_MS };
  if (tries.count >= MAX_WRONG) return fail("Too many wrong passwords. Please wait 15 minutes and try again.", 429);

  // Counted before the password is checked, so guesses sent all at once can't slip past the limit.
  tries.count++;
  wrong.set(ip, tries);
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  const ok = typeof body?.password === "string" && passwordMatches(body.password);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // slows down anyone guessing passwords
    return fail("That password isn't right.", 401);
  }
  wrong.delete(ip);
  const { value, maxAge } = createSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  return res;
}

/** Log out. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
