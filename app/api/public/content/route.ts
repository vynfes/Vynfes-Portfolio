import { NextResponse } from "next/server";
import { readAllContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const content = await readAllContent();
    return NextResponse.json(content, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return NextResponse.json({ error: "Website content is temporarily unavailable." }, { status: 503 });
  }
}
