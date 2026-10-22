/**
 * Whether this browser holds a PennyPlan sign-in cookie. Better Auth names it `better-auth.session_token`, with a
 * `__Secure-` prefix on https. This is a cheap "has someone signed in here" check for redirects and the landing page: it
 * costs no network call, so pages still open with no signal (CLAUDE.md: offline is normal). It does NOT prove the
 * session is still good. The API checks that on every data call, and an expired session shows the calm "Sign in" button
 * (the outbox is kept). Never use this to decide what data someone may see.
 */
export const SESSION_COOKIE_NAMES = ["better-auth.session_token", "__Secure-better-auth.session_token"] as const;

export const hasSessionCookie = (get: (name: string) => { value: string } | undefined): boolean => SESSION_COOKIE_NAMES.some((name) => !!get(name)?.value);

/** Where to send someone who is not signed in, and bring them back after. Only plain in-app paths are kept (no open redirect). */
export const signInPath = (next?: string | null): string => {
  const safe = next && /^\/(?!\/)[A-Za-z0-9/_\-?=&.%]*$/.test(next) && !next.startsWith("/sign-") ? next : "/app";
  return `/sign-in?next=${encodeURIComponent(safe)}`;
};

/** The same rule for a `next` value read from a link: anything that is not a plain in-app path becomes /app. */
export const safeNext = (next?: string | null): string => decodeURIComponent(signInPath(next).split("next=")[1]);
