import { AccessTokenError } from "@auth0/nextjs-auth0/errors";
import { NextResponse, type NextRequest } from "next/server";
import { auth0 } from "@/lib/auth0";
import {
  MAX_BODY_BYTES,
  UPSTREAM_TIMEOUT_MS,
  buildClientHeaders,
  buildUpstreamHeaders,
  buildUpstreamUrl,
  isAllowedMethod,
  isTrustedOrigin,
  isUnsafeMethod,
  proxyErrors,
  type ProxyError,
} from "@/lib/bff/proxy";

/**
 * The only way the browser reaches the API (ADR 0005). It checks the person's session cookie, attaches the API
 * access token on the server, and forwards the call. The token never reaches the browser.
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

  // 3. A signed-in person, with a usable (or refreshable) access token.
  let token: string;
  try {
    const session = await auth0.getSession();
    if (!session) return fail(proxyErrors.sessionExpired);
    token = (await auth0.getAccessToken()).token;
  } catch (error) {
    if (error instanceof AccessTokenError) return fail(proxyErrors.sessionExpired);
    throw error;
  }

  // 4. Forward a bounded body.
  let body: ArrayBuffer | undefined;
  if (request.method !== "GET") {
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY_BYTES) return fail(proxyErrors.tooLarge);
  }

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers: buildUpstreamHeaders(request.headers, token),
      body: body && body.byteLength > 0 ? body : undefined,
      redirect: "manual", // never follow a redirect to somewhere else
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
    const noBody = upstream.status === 204 || upstream.status === 304;
    return new NextResponse(noBody ? null : upstream.body, { status: upstream.status, headers: buildClientHeaders(upstream.headers) });
  } catch {
    // The API is down or slow. A distinct code lets the app treat this as "try again later", not "your data is bad".
    return fail(proxyErrors.unavailable);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
