import { NextRequest, NextResponse } from "next/server";
import { deny, fail, sanityMessage } from "@/lib/admin/api";
import { importExistingContent } from "@/lib/admin/import";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const denied = await deny();
  if (denied) return denied;
  try {
    return NextResponse.json(await importExistingContent(req.nextUrl.origin));
  } catch (error) {
    return fail(sanityMessage(error), 502);
  }
}
