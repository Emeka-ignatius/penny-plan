import { NextResponse, type NextRequest } from "next/server";
import { hasSessionCookie, signInPath } from "./lib/session";

/**
 * Two jobs on every page request:
 *
 * 1. **Content-Security-Policy.** A fresh random nonce is minted per request and placed in the policy; Next.js reads the
 *    policy from the request headers and stamps the same nonce onto every script it emits, so inline framework scripts run
 *    while anything injected by an attacker (which has no nonce) does not. Scripts are limited to this origin, the nonce and
 *    Vercel's analytics host; everything else is locked to `'self'`. This is why pages render dynamically (a per-request
 *    nonce cannot be baked into a cached page) — the signed-in app is already dynamic, and the marketing pages stay fully
 *    server-rendered for search engines, just not statically cached.
 * 2. **Auth gate for /app.** Someone with no sign-in cookie is sent to sign in and brought back. A cheap check with no
 *    network call, so pages still open offline; the API re-validates the session on every data call.
 *
 * `style-src` keeps `'unsafe-inline'`: inline styles cannot execute code (Tailwind and the animation library rely on them),
 * and this is the standard, accepted trade-off. Static assets and `/api` are excluded by the matcher below.
 */

/** A base64 nonce from 16 random bytes. `btoa`/`crypto` are both available in the Edge runtime middleware runs in. */
function makeNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

/**
 * SHA-256 of next-themes' inline bootstrap script (the one that sets light/dark before paint). It is byte-identical on
 * every page and is injected into the document shell, which Next.js does not stamp its request nonce onto, so it is
 * allowed by hash instead. If the theme flashes and the console shows a script-src violation after upgrading next-themes
 * or changing the ThemeProvider props, recompute this: fetch a page, take the bytes inside that `<script>…</script>`, and
 * `sha256 → base64`.
 */
const THEME_SCRIPT_HASH = "'sha256-n46vPwSWuMC0W703pBofImv82Z26xo4LXymv0E9caPk='";

function contentSecurityPolicy(nonce: string): string {
  // `next dev` runs every module through eval(); without this no script runs on localhost and no button works.
  // Only ever in development: a built app does not use eval, and allowing it there would weaken the policy.
  const devEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  return [
    "default-src 'self'",
    // 'self' covers Next's /_next chunks; the nonce covers Next's inline scripts (stamped automatically); the hash covers
    // next-themes' inline script; va.vercel-scripts.com is the analytics script when not served from Vercel's own origin.
    `script-src 'self' 'nonce-${nonce}' ${THEME_SCRIPT_HASH} https://va.vercel-scripts.com${devEval}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    // same-origin API (via /api/proxy) and the analytics beacon
    "connect-src 'self' https://va.vercel-scripts.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export function middleware(request: NextRequest) {
  const nonce = makeNonce();
  const csp = contentSecurityPolicy(nonce);

  // Next.js reads the nonce from the Content-Security-Policy on the REQUEST headers and stamps it onto the scripts it renders.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("content-security-policy", csp);

  // Auth gate: unauthenticated visitors to /app go to sign in (carrying the CSP so the redirect page is covered too).
  if (request.nextUrl.pathname.startsWith("/app") && !hasSessionCookie((name) => request.cookies.get(name))) {
    const { pathname, search } = request.nextUrl;
    const redirect = NextResponse.redirect(new URL(signInPath(pathname + search), request.url));
    redirect.headers.set("content-security-policy", csp);
    return redirect;
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("content-security-policy", csp);
  return response;
}

export const config = {
  // Every document route, but not /api, Next's build assets, or any file with an extension (images, sw.js, the manifest).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
