import { NextResponse } from "next/server";
import { createSessionToken, sessionCookieName, sessionCookieOptions, verifyCredentials } from "@/lib/auth";
import { hasValidOrigin } from "@/lib/http";

const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const forwarded = request.headers.get("x-forwarded-for") || "unknown";
  const ip = forwarded.split(",")[0].trim();
  const now = Date.now();
  const current = attempts.get(ip);
  if (current && current.resetAt > now && current.count >= 8) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }
  try {
    const body = await request.json() as { username?: string; password?: string };
    const ok = verifyCredentials(String(body.username || ""), String(body.password || ""));
    if (!ok) {
      const next = !current || current.resetAt <= now ? { count: 1, resetAt: now + 15 * 60 * 1000 } : { ...current, count: current.count + 1 };
      attempts.set(ip, next);
      return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
    }
    attempts.delete(ip);
    const response = NextResponse.json({ success: true });
    response.cookies.set(sessionCookieName(), createSessionToken(), sessionCookieOptions());
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Login failed." }, { status: 500 });
  }
}
