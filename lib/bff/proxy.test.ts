import { describe, expect, it } from "vitest";
import {
  MAX_QUERY_LENGTH,
  buildClientHeaders,
  buildUpstreamHeaders,
  buildUpstreamUrl,
  clientIp,
  isAllowedMethod,
  isAuthRoute,
  isTrustedOrigin,
  isUnsafeMethod,
} from "./proxy";

const API = "https://api.pennyplan.example";

describe("buildUpstreamUrl: only plain /v1 routes on the API's own origin", () => {
  it("builds the URL for ordinary calls", () => {
    expect(buildUpstreamUrl(["v1", "entries"], "", API)?.href).toBe(`${API}/v1/entries`);
    expect(buildUpstreamUrl(["v1", "entries", "3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b"], "", API)?.pathname).toBe("/v1/entries/3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b");
    expect(buildUpstreamUrl(["v1", "budgets", "safe-to-spend"], "", API)?.pathname).toBe("/v1/budgets/safe-to-spend");
    expect(buildUpstreamUrl(["v1", "me", "consents", "WHATSAPP_MESSAGING"], "", API)?.pathname).toBe("/v1/me/consents/WHATSAPP_MESSAGING");
  });

  it("passes the query string through", () => {
    expect(buildUpstreamUrl(["v1", "entries"], "?limit=20&cursor=abc", API)?.search).toBe("?limit=20&cursor=abc");
  });

  it.each([
    ["path traversal with dots", ["v1", "..", "admin"]],
    ["a single dot", ["v1", ".", "entries"]],
    ["a dot inside a name", ["v1", "entries.json"]],
    ["an encoded slash", ["v1", "entries%2F..%2Fadmin"]],
    ["a real slash inside a segment", ["v1", "entries/../admin"]],
    ["a backslash", ["v1", "entries\\..\\admin"]],
    ["a null byte", ["v1", "entries\0"]],
    ["a colon (scheme or port tricks)", ["v1", "http:", "evil.com"]],
    ["an absolute URL as a segment", ["v1", "https://evil.example/x"]],
    ["an at-sign (userinfo trick)", ["v1", "evil.com@api"]],
    ["a space", ["v1", "my entries"]],
    ["unicode lookalikes", ["v1", "entrıes"]],
    ["an empty segment", ["v1", "", "entries"]],
    ["a very long segment", ["v1", "a".repeat(129)]],
  ])("refuses %s", (_label, segments) => {
    expect(buildUpstreamUrl(segments as string[], "", API)).toBeNull();
  });

  it.each([
    ["nothing at all", []],
    ["only v1", ["v1"]],
    ["a different version", ["v2", "entries"]],
    ["no version", ["entries"]],
    ["the docs", ["docs"]],
    ["a health path outside v1", ["health"]],
    ["upper-case V1", ["V1", "entries"]],
  ])("refuses %s", (_label, segments) => {
    expect(buildUpstreamUrl(segments, "", API)).toBeNull();
  });

  it("refuses a malformed or oversized query string", () => {
    expect(buildUpstreamUrl(["v1", "entries"], "limit=1", API)).toBeNull(); // must start with ?
    expect(buildUpstreamUrl(["v1", "entries"], `?q=${"a".repeat(MAX_QUERY_LENGTH)}`, API)).toBeNull();
  });

  it("can never leave the API's origin, whatever the input", () => {
    for (const evil of ["//evil.example", "/\\evil.example", "@evil.example", "evil.example#"]) {
      const url = buildUpstreamUrl(["v1", "entries"], `?next=${evil}`, API);
      expect(url?.origin ?? API).toBe(API);
      expect(url?.hostname).toBe("api.pennyplan.example");
    }
  });

  it("refuses when the API address itself is broken", () => {
    expect(buildUpstreamUrl(["v1", "entries"], "", "not a url")).toBeNull();
    expect(buildUpstreamUrl(["v1", "entries"], "", "")).toBeNull();
  });
});

describe("methods", () => {
  it("allows only the ones the API uses, and knows which change data", () => {
    for (const m of ["GET", "POST", "PUT", "PATCH", "DELETE", "get"]) expect(isAllowedMethod(m)).toBe(true);
    for (const m of ["TRACE", "CONNECT", "OPTIONS", "HEAD", "PROPFIND"]) expect(isAllowedMethod(m)).toBe(false);
    expect(isUnsafeMethod("GET")).toBe(false);
    for (const m of ["POST", "PUT", "PATCH", "DELETE"]) expect(isUnsafeMethod(m)).toBe(true);
  });
});

describe("isTrustedOrigin: forged cross-site requests are refused", () => {
  const requestUrl = "https://app.pennyplan.example/api/proxy/v1/entries";

  it("accepts a request from our own site", () => {
    expect(isTrustedOrigin({ requestUrl, origin: "https://app.pennyplan.example", secFetchSite: "same-origin" })).toBe(true);
  });

  it("refuses another site, even one that merely contains our name", () => {
    for (const origin of ["https://evil.example", "https://app.pennyplan.example.evil.example", "http://app.pennyplan.example", "https://app.pennyplan.example:8443", "null"]) {
      expect(isTrustedOrigin({ requestUrl, origin, secFetchSite: "cross-site" })).toBe(false);
    }
  });

  it("with no Origin, trusts only a browser that says the request is same-origin", () => {
    expect(isTrustedOrigin({ requestUrl, origin: null, secFetchSite: "same-origin" })).toBe(true);
    expect(isTrustedOrigin({ requestUrl, origin: null, secFetchSite: "cross-site" })).toBe(false);
    expect(isTrustedOrigin({ requestUrl, origin: null, secFetchSite: "same-site" })).toBe(false);
    expect(isTrustedOrigin({ requestUrl, origin: null, secFetchSite: null })).toBe(false);
  });

  it("also trusts the configured public address (a proxy may change the host we see)", () => {
    expect(isTrustedOrigin({ requestUrl: "http://internal:3000/x", origin: "https://app.pennyplan.example", secFetchSite: null, appBaseUrl: "https://app.pennyplan.example" })).toBe(true);
    expect(isTrustedOrigin({ requestUrl: "http://internal:3000/x", origin: "https://evil.example", secFetchSite: null, appBaseUrl: "https://app.pennyplan.example" })).toBe(false);
  });

  it("refuses when the request URL is unreadable", () => {
    expect(isTrustedOrigin({ requestUrl: "nonsense", origin: "https://a.example", secFetchSite: "same-origin" })).toBe(false);
  });
});

describe("headers", () => {
  const ctx = { clientIp: "102.89.0.7", origin: "https://app.pennyplan.example" };

  it("forwards only what the API needs, plus the sign-in cookie, and never a client-sent Authorization", () => {
    const incoming = new Headers({
      cookie: "better-auth.session_token=SIGNED",
      authorization: "Bearer attacker-supplied",
      "x-forwarded-for": "6.6.6.6",
      "x-user-id": "someone-else",
      host: "app.pennyplan.example",
      origin: "https://evil.example",
      "content-type": "application/json",
      accept: "application/json",
      "idempotency-key": "abc",
    });
    const out = buildUpstreamHeaders(incoming, ctx);
    expect(Object.fromEntries(out.entries())).toEqual({
      cookie: "better-auth.session_token=SIGNED",
      "x-forwarded-for": "102.89.0.7", // from what this server saw, not what the page claimed
      origin: "https://app.pennyplan.example",
      "content-type": "application/json",
      accept: "application/json",
      "idempotency-key": "abc",
    });
    expect(out.get("authorization")).toBeNull();
    expect(out.get("x-user-id")).toBeNull();
  });

  it("passes on where the first visit came from, and only from our own cookie value", () => {
    const incoming = new Headers({ cookie: "pp_ref=tiktok", "x-signup-source": "forged" });
    expect(buildUpstreamHeaders(incoming, { ...ctx, signupSource: "tiktok" }).get("x-signup-source")).toBe("tiktok");
    expect(buildUpstreamHeaders(incoming, ctx).get("x-signup-source")).toBeNull(); // a header from the page is never forwarded
  });

  it("takes the client address from the host's headers", () => {
    expect(clientIp(new Headers({ "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2" }))).toBe("1.1.1.1");
    expect(clientIp(new Headers({ "x-forwarded-for": "2.2.2.2, 10.0.0.1" }))).toBe("2.2.2.2");
    expect(clientIp(new Headers())).toBeNull();
  });

  const upstream = () => {
    const h = new Headers({
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="x.csv"',
      "cache-control": "public, max-age=31536000",
      "access-control-allow-origin": "*",
      location: "/app",
      server: "internal-details",
      "x-powered-by": "express",
    });
    h.append("set-cookie", "better-auth.session_token=A; Path=/; HttpOnly");
    h.append("set-cookie", "other=B; Path=/");
    return h;
  };

  it("on ordinary routes returns only safe headers: no cookies, no redirect, no caching", () => {
    const out = buildClientHeaders(upstream());
    expect(out.getSetCookie()).toEqual([]);
    expect(out.get("location")).toBeNull();
    expect(out.get("server")).toBeNull();
    expect(out.get("access-control-allow-origin")).toBeNull();
    expect(out.get("content-type")).toBe("application/json");
    expect(out.get("content-disposition")).toContain("attachment");
    expect(out.get("cache-control")).toBe("no-store"); // never the API's "public" caching
    expect(out.get("x-content-type-options")).toBe("nosniff");
  });

  it("on sign-in routes lets every cookie and an in-app redirect through", () => {
    const out = buildClientHeaders(upstream(), { auth: true, appOrigin: "https://app.pennyplan.example" });
    expect(out.getSetCookie()).toHaveLength(2);
    expect(out.get("location")).toBe("/app");
    expect(out.get("cache-control")).toBe("no-store");
  });

  it("never follows a redirect to another site, even on sign-in routes", () => {
    for (const location of ["https://evil.example/x", "//evil.example", "/\\evil.example", "javascript:alert(1)", "https://app.pennyplan.example.evil.example/"]) {
      const h = new Headers({ location });
      expect(buildClientHeaders(h, { auth: true, appOrigin: "https://app.pennyplan.example" }).get("location")).toBeNull();
    }
    expect(buildClientHeaders(new Headers({ location: "https://app.pennyplan.example/app?x=1" }), { auth: true, appOrigin: "https://app.pennyplan.example" }).get("location")).toBe("/app?x=1");
  });
});

describe("isAuthRoute", () => {
  it("is true only for /v1/auth/...", () => {
    expect(isAuthRoute(["v1", "auth", "sign-in", "magic-link"])).toBe(true);
    expect(isAuthRoute(["v1", "entries"])).toBe(false);
    expect(isAuthRoute(["v1", "me", "auth"])).toBe(false);
  });
});
