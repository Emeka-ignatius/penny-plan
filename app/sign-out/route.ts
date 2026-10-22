import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAMES } from "@/lib/session";

/**
 * Signs the person out: ends the session at the API, clears the cookie here, and goes home. A plain link works from
 * anywhere (Settings, the "someone else's entries are on this phone" screen). Their unsent entries stay on the phone.
 */
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url));
  const apiBase = process.env.API_URL;
  const cookie = request.headers.get("cookie");
  if (apiBase && cookie) {
    try {
      const upstream = await fetch(`${new URL(apiBase).origin}/v1/auth/sign-out`, {
        method: "POST",
        headers: {
          cookie,
          "content-type": "application/json",
          origin: new URL(process.env.APP_BASE_URL ?? request.url).origin,
          ...(request.headers.get("x-real-ip") ? { "x-forwarded-for": request.headers.get("x-real-ip") as string } : {}),
        },
        body: "{}",
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      for (const c of upstream.headers.getSetCookie()) response.headers.append("set-cookie", c);
    } catch {
      // The API could not be reached: the cookie is still cleared below, so this phone is signed out.
    }
  }
  for (const name of SESSION_COOKIE_NAMES) response.cookies.set(name, "", { maxAge: 0, path: "/" });
  response.headers.set("cache-control", "no-store");
  return response;
}
