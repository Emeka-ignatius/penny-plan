"use client";

import { passkeyClient } from "@better-auth/passkey/client";
import { createAuthClient } from "better-auth/react";
import { magicLinkClient } from "better-auth/client/plugins";

/**
 * Talks to PennyPlan's own sign-in (Google, passkeys, the email link). Every call goes to this site's /api/proxy, which
 * forwards to the API, so the sign-in cookie belongs to this site. Only the sign-in page loads this file.
 */
export const authClient = createAuthClient({
  baseURL: typeof window === "undefined" ? undefined : window.location.origin,
  basePath: "/api/proxy/v1/auth",
  plugins: [magicLinkClient(), passkeyClient()],
});
