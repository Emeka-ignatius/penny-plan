/**
 * Where a visit came from: the short word after ?ref= on a link (tiktok, ig, fb, wrap). It is remembered for 30 days in a small
 * cookie of ours (first visit wins, so a later link cannot take the credit), and handed to the API when the account is first made,
 * so we can tell which platform actually brings sign-ups, not just views. It holds one word, never anything about the person.
 */
export const REF_COOKIE = "pp_ref";
export const REF_DAYS = 30;

const PLAIN_WORD = /^[a-z0-9_-]{1,30}$/i;

/** A ref is kept only if it is a short plain word, lower-cased. */
export const cleanRef = (value: string | null | undefined): string | null => {
  const v = value?.trim();
  return v && PLAIN_WORD.test(v) ? v.toLowerCase() : null;
};

/** The ref saved in a Cookie header, or null. */
export function refFromCookieHeader(header: string | null | undefined): string | null {
  for (const part of (header ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === REF_COOKIE) return cleanRef(decodeURIComponent(rest.join("=")));
  }
  return null;
}

/**
 * What to do on arriving at a page: the cookie to set, or null to leave things as they are. A link with no ref, a ref that is not a
 * plain word, or a visitor who already has one (first visit wins) sets nothing.
 */
export function refCookieToSet(search: string, existing: string | null | undefined, secure: boolean): string | null {
  if (cleanRef(existing)) return null;
  const ref = cleanRef(new URLSearchParams(search).get("ref"));
  if (!ref) return null;
  return `${REF_COOKIE}=${ref}; Max-Age=${REF_DAYS * 24 * 60 * 60}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}
