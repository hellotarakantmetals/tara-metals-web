import { NextRequest, NextResponse } from "next/server";
import { adminConfigured, createSession, passwordMatches, SESSION_COOKIE } from "@/lib/admin/auth";
import { fail } from "@/lib/admin/api";

export async function POST(req: NextRequest) {
  if (!adminConfigured()) return fail("The admin isn't switched on yet. Ask your developer to finish the setup.", 503);
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  const ok = typeof body?.password === "string" && passwordMatches(body.password);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // slows down anyone guessing passwords
    return fail("That password isn't right.", 401);
  }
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
