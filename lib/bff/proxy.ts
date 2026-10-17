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

/** Only these request headers go to the API. Notably NOT the cookie, and nothing the page could use to impersonate. */
const FORWARD_HEADERS = ["content-type", "accept", "accept-language", "idempotency-key"];

export function buildUpstreamHeaders(incoming: Headers, accessToken: string): Headers {
  const out = new Headers();
  for (const name of FORWARD_HEADERS) {
    const value = incoming.get(name);
    if (value) out.set(name, value);
  }
  out.set("authorization", `Bearer ${accessToken}`);
  return out;
}

/** Only these response headers go back. Never a Set-Cookie from the API, and never anything cacheable. */
const RETURN_HEADERS = ["content-type", "content-disposition"];

export function buildClientHeaders(upstream: Headers): Headers {
  const out = new Headers();
  for (const name of RETURN_HEADERS) {
    const value = upstream.get(name);
    if (value) out.set(name, value);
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
