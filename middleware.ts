import { NextResponse, type NextRequest } from "next/server";
import { hasSessionCookie, signInPath } from "./lib/session";

/**
 * Sends someone with no sign-in cookie from /app to the sign-in page (and back afterwards). A cheap check with no network
 * call; the API still validates the session on every data call (see lib/session.ts).
 */
export function middleware(request: NextRequest) {
  if (!hasSessionCookie((name) => request.cookies.get(name))) {
    const { pathname, search } = request.nextUrl;
    return NextResponse.redirect(new URL(signInPath(pathname + search), request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*"],
};
