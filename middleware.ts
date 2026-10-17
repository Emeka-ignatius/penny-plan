import type { NextRequest } from "next/server";
import { auth0 } from "./lib/auth0";

/**
 * Runs Auth0's session handling on every page request (it mounts /auth/* and keeps the session cookie fresh).
 * Pages that need a signed-in user check the session themselves; the API proxy always does.
 */
export async function middleware(request: NextRequest) {
  return auth0.middleware(request);
}

export const config = {
  matcher: [
    // everything except static files and metadata, which have no session to maintain
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|opengraph-image.png|assets|icons|sw.js).*)",
  ],
};
