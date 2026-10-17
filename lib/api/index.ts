import createClient from "openapi-fetch";
import type { paths } from "./schema";

/**
 * The only way the web app talks to the API. Types come from the generated `schema.d.ts`; never hand-write request
 * or response types (see CLAUDE.md here).
 *
 * In the browser every call goes to THIS site's own `/api/proxy/*` route, which checks the person's sign-in cookie,
 * attaches the API token on the server and forwards the call (ADR 0005). The browser never sees an API token, so
 * there is no API address or credential to configure here.
 */
export const PROXY_BASE = "/api/proxy";

export function createApiClient(baseUrl: string = PROXY_BASE) {
  return createClient<paths>({
    baseUrl,
    // Personal data must never come from a cache, and the browser must send the sign-in cookie.
    cache: "no-store",
    credentials: "same-origin",
  });
}

export type { paths } from "./schema";
