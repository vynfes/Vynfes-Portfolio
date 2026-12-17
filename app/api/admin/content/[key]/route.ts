import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readContentKey, writeContentKey } from "@/lib/content";
import { isContentKey, validateContent } from "@/lib/validation";
import type { ContentKey, SiteContent } from "@/lib/types";
import { hasValidOrigin } from "@/lib/http";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { key } = await context.params;
  if (!isContentKey(key)) return NextResponse.json({ error: "Unknown content section." }, { status: 404 });
  try { return NextResponse.json(await readContentKey(key)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load content." }, { status: 500 }); }
}

export async function PUT(request: Request, context: { params: Promise<{ key: string }> }) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { key } = await context.params;
  if (!isContentKey(key)) return NextResponse.json({ error: "Unknown content section." }, { status: 404 });
  try {
    const value = await request.json();
    const validationError = validateContent(key, value);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    await writeContentKey(key as ContentKey, value as SiteContent[ContentKey]);
    return NextResponse.json({ success: true, message: "Changes saved." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save changes." }, { status: 500 });
  }
}
