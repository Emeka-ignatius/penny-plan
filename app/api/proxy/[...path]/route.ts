import { NextResponse, type NextRequest } from "next/server";
import {
  MAX_BODY_BYTES,
  UPSTREAM_TIMEOUT_MS,
  buildClientHeaders,
  buildUpstreamHeaders,
  buildUpstreamUrl,
  clientIp,
  isAllowedMethod,
  isAuthRoute,
  isTrustedOrigin,
  isUnsafeMethod,
  proxyErrors,
  type ProxyError,
} from "@/lib/bff/proxy";
import { refFromCookieHeader } from "@/lib/ref";

/**
 * The only way the browser reaches the API (ADR 0005). The person's sign-in cookie belongs to THIS site; the proxy
 * forwards it so the API can tell who is calling, and passes back the cookies the API sets while someone signs in
 * (only on /v1/auth routes). The API decides who may do what: a call with no good session comes back 401.
 */
export const dynamic = "force-dynamic";

const fail = ({ status, body }: ProxyError) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

async function handle(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if (!isAllowedMethod(request.method)) return fail(proxyErrors.methodNotAllowed);

  const apiBase = process.env.API_URL;
  if (!apiBase) return fail(proxyErrors.notConfigured);

  // 1. Only plain /v1 routes on the API's own origin.
  const { path } = await context.params;
  const target = buildUpstreamUrl(path, request.nextUrl.search, apiBase);
  if (!target) return fail(proxyErrors.badPath);

  // 2. A cookie authenticates this request, so a state-changing call must come from our own pages.
  if (
    isUnsafeMethod(request.method) &&
    !isTrustedOrigin({
      requestUrl: request.url,
      origin: request.headers.get("origin"),
      secFetchSite: request.headers.get("sec-fetch-site"),
      appBaseUrl: process.env.APP_BASE_URL,
    })
  ) {
    return fail(proxyErrors.forbiddenOrigin);
  }

  // 3. Forward a bounded body.
  let body: ArrayBuffer | undefined;
  if (request.method !== "GET") {
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY_BYTES) return fail(proxyErrors.tooLarge);
  }

  const auth = isAuthRoute(path);
  const appOrigin = new URL(process.env.APP_BASE_URL ?? request.url).origin;
  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers: buildUpstreamHeaders(request.headers, { clientIp: clientIp(request.headers), origin: appOrigin, signupSource: refFromCookieHeader(request.headers.get("cookie")) }),
      body: body && body.byteLength > 0 ? body : undefined,
      redirect: "manual", // never follow a redirect to somewhere else
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
    // No good session: the app reacts to this one code (it keeps the person's unsent entries and offers "Sign in").
    if (upstream.status === 401 && !auth) return fail(proxyErrors.sessionExpired);
    const noBody = upstream.status === 204 || upstream.status === 304 || (upstream.status >= 300 && upstream.status < 400);
    return new NextResponse(noBody ? null : upstream.body, { status: upstream.status, headers: buildClientHeaders(upstream.headers, { auth, appOrigin }) });
  } catch {
    // The API is down or slow. A distinct code lets the app treat this as "try again later", not "your data is bad".
    return fail(proxyErrors.unavailable);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
