import { NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
import { clearedSessionCookies, hasSessionCookie, safeNext, signInPath } from "./session";

describe("signing out clears the cookie on https as well as on localhost", () => {
  const headers = () => {
    const response = NextResponse.redirect("https://example.com/");
    for (const cookie of clearedSessionCookies()) response.cookies.set(cookie);
    return response.headers.getSetCookie();
  };
  const secureOne = () => headers().find((h) => h.startsWith("__Secure-better-auth.session_token="))!;

  it("deletes the https cookie WITH the Secure flag (without it the browser keeps the cookie)", () => {
    expect(secureOne()).toMatch(/Max-Age=0/i);
    expect(secureOne()).toMatch(/;\s*Secure/i);
    expect(secureOne()).toMatch(/Path=\//i);
  });

  it("deletes the plain cookie too, without Secure (localhost has no https)", () => {
    const plain = headers().find((h) => h.startsWith("better-auth.session_token="))!;
    expect(plain).toMatch(/Max-Age=0/i);
    expect(plain).not.toMatch(/;\s*Secure/i);
  });

  it("empties both, and keeps them out of reach of page scripts", () => {
    for (const h of headers()) {
      expect(h).toMatch(/=;/);
      expect(h).toMatch(/HttpOnly/i);
    }
  });
});

describe("session cookie check", () => {
  it("sees either cookie name", () => {
    expect(hasSessionCookie((n) => (n === "__Secure-better-auth.session_token" ? { value: "x" } : undefined))).toBe(true);
    expect(hasSessionCookie((n) => (n === "better-auth.session_token" ? { value: "x" } : undefined))).toBe(true);
    expect(hasSessionCookie(() => undefined)).toBe(false);
    expect(hasSessionCookie(() => ({ value: "" }))).toBe(false);
  });
});

describe("where to go after sign-in", () => {
  it("keeps plain in-app paths and refuses anything else", () => {
    expect(safeNext("/app/activity")).toBe("/app/activity");
    for (const evil of ["//evil.example", "https://evil.example", "/\\evil.example", "/sign-in", undefined, null]) expect(safeNext(evil as string | null | undefined)).toBe("/app");
    expect(signInPath("/app/budgets")).toBe("/sign-in?next=%2Fapp%2Fbudgets");
  });
});
