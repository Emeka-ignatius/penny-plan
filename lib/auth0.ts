import { Auth0Client } from "@auth0/nextjs-auth0/server";

/**
 * Server-side sign-in (ADR 0005). Auth0's SDK keeps the session in an encrypted, HttpOnly, Secure cookie:
 * page JavaScript can never read the tokens. It refreshes the access token on the server and mounts the
 * /auth/login, /auth/logout and /auth/callback routes through middleware.ts.
 *
 * Needs, as SERVER environment variables only (never NEXT_PUBLIC_*): AUTH0_DOMAIN, AUTH0_CLIENT_ID,
 * AUTH0_CLIENT_SECRET, AUTH0_SECRET (32+ random bytes), APP_BASE_URL, AUTH0_AUDIENCE.
 */
export const auth0 = new Auth0Client({
  authorizationParameters: {
    // The audience makes Auth0 issue an access token for OUR API (not just an identity token).
    audience: process.env.AUTH0_AUDIENCE,
    // offline_access gives a refresh token, so the session can outlive the short-lived access token.
    scope: "openid profile email offline_access",
  },
});
