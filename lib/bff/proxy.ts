/**
 * Pure helpers for the API proxy (app/api/proxy). The browser never holds the API token: it calls THIS server, which
 * attaches the token and forwards the call. Because this is the one door between the browser and the API, every
 * decision about what may pass is here as a plain function, so each attack on it has a test.
 */

/** The biggest request body the proxy will forward. A full sync batch (200 entries) is well under 100 KB. */
export const MAX_BODY_BYTES = 1_000_000;
export const MAX_QUERY_LENGTH = 2000;
export const UPSTREAM_TIMEOUT_MS = 15_000;

/** A path segment: letters, digits, underscore, tilde and hyphen only. No dots, slashes, percent signs or colons. */
const SEGMENT = /^[A-Za-z0-9_~-]{1,128}$/;
const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const isAllowedMethod = (method: string) => ALLOWED_METHODS.has(method.toUpperCase());
export const isUnsafeMethod = (method: string) => UNSAFE_METHODS.has(method.toUpperCase());

/**
 * Builds the API URL for a proxied call, or returns null if it is not a plain /v1 route.
 * The check is strict on purpose: the result must stay on the API's own origin and under /v1, whatever the input.
 */
export function buildUpstreamUrl(segments: string[], search: string, apiBase: string): URL | null {
  if (segments.length < 2 || segments[0] !== "v1") return null;
  if (!segments.every((s) => SEGMENT.test(s))) return null;
  if (search.length > MAX_QUERY_LENGTH || (search !== "" && !search.startsWith("?"))) return null;

  let base: URL;
  try {
    base = new URL(apiBase);
  } catch {
    return null;
  }
  const url = new URL(`${base.origin}/${segments.join("/")}`);
  url.search = search;
  // Belt and braces: whatever happened above, it must still be the API's origin and a /v1 path.
  if (url.origin !== base.origin || !url.pathname.startsWith("/v1/")) return null;
  return url;
}

/**
 * Cross-site request forgery guard for state-changing calls. The session is a cookie, which a browser attaches
 * automatically, so a malicious site could make the browser send a request on the person's behalf. A same-origin
 * request carries our own Origin; anything else is refused.
 */
export function isTrustedOrigin(opts: { requestUrl: string; origin: string | null; secFetchSite: string | null; appBaseUrl?: string }): boolean {
  const allowed = new Set<string>();
  try {
    allowed.add(new URL(opts.requestUrl).origin);
    if (opts.appBaseUrl) allowed.add(new URL(opts.appBaseUrl).origin);
  } catch {
    return false;
  }
  if (opts.origin) return allowed.has(opts.origin);
  // No Origin header: only accept it if the browser vouches that the request came from this very site.
  return opts.secFetchSite === "same-origin";
}

/** Sign-in routes (Google, passkeys, the email link). The only routes that may set a cookie or redirect. */
export const isAuthRoute = (segments: string[]) => segments[0] === "v1" && segments[1] === "auth";

/**
 * The visitor's real address, for the API's sign-in rate limits. Read from what the host (Vercel) set, never from
 * anything the page could add: the first x-forwarded-for entry is the client on the platforms we use.
 */
export function clientIp(incoming: Headers): string | null {
  const real = incoming.get("x-real-ip")?.trim();
  if (real) return real;
  return incoming.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

/**
 * Only these request headers go to the API. The sign-in cookie goes so the API can tell who is calling. A client-sent
 * Authorization header never does (it would outrank the cookie), nor anything else the page could use to impersonate.
 * The address and origin are set here from what this server saw, overwriting whatever the page sent.
 */
const FORWARD_HEADERS = ["content-type", "accept", "accept-language", "idempotency-key", "cookie"];

export function buildUpstreamHeaders(incoming: Headers, opts: { clientIp: string | null; origin: string; signupSource?: string | null }): Headers {
  const out = new Headers();
  for (const name of FORWARD_HEADERS) {
    const value = incoming.get(name);
    if (value) out.set(name, value);
  }
  if (opts.clientIp) out.set("x-forwarded-for", opts.clientIp);
  out.set("origin", opts.origin);
  // Where the person's first visit came from. Read from OUR cookie by this server, never from a header the page could set.
  if (opts.signupSource) out.set("x-signup-source", opts.signupSource);
  return out;
}

/** A redirect may only go to a page of ours: a plain in-app path, or our own address. Anything else is dropped. */
export function safeLocation(location: string | null, appOrigin: string): string | null {
  if (!location) return null;
  if (/^\/(?![/\\])/.test(location)) return location;
  try {
    const url = new URL(location);
    return url.origin === appOrigin ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}

/**
 * Only these response headers go back. Cookies and redirects pass ONLY for sign-in routes (that is how a person gets
 * signed in); every other route can never set a cookie or move the browser. Never anything cacheable.
 */
const RETURN_HEADERS = ["content-type", "content-disposition"];

export function buildClientHeaders(upstream: Headers, opts: { auth?: boolean; appOrigin?: string } = {}): Headers {
  const out = new Headers();
  for (const name of RETURN_HEADERS) {
    const value = upstream.get(name);
    if (value) out.set(name, value);
  }
  if (opts.auth) {
    for (const cookie of upstream.getSetCookie()) out.append("set-cookie", cookie);
    const location = safeLocation(upstream.get("location"), opts.appOrigin ?? "");
    if (location) out.set("location", location);
  }
  // Personal financial data: never let a browser, proxy or CDN keep a copy.
  out.set("cache-control", "no-store");
  out.set("x-content-type-options", "nosniff");
  return out;
}

export interface ProxyError {
  status: number;
  body: { code: string; message: string };
}

/** The shapes of error the proxy itself produces. The `code`s are what the app reacts to. */
export const proxyErrors = {
  sessionExpired: { status: 401, body: { code: "SESSION_EXPIRED", message: "Sign in to continue." } },
  forbiddenOrigin: { status: 403, body: { code: "FORBIDDEN", message: "This request did not come from the app." } },
  badPath: { status: 404, body: { code: "NOT_FOUND", message: "Not found." } },
  methodNotAllowed: { status: 405, body: { code: "METHOD_NOT_ALLOWED", message: "That method is not allowed." } },
  tooLarge: { status: 413, body: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large." } },
  unavailable: { status: 502, body: { code: "UPSTREAM_UNAVAILABLE", message: "The service is not reachable right now." } },
  notConfigured: { status: 503, body: { code: "NOT_CONFIGURED", message: "The service is not configured." } },
} satisfies Record<string, ProxyError>;
