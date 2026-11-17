import { describe, expect, it } from "vitest";
import { cleanRef, refCookieToSet, refFromCookieHeader } from "./ref";

describe("a ref from a link", () => {
  it("is kept only when it is a short plain word, in lower case", () => {
    expect(cleanRef("TikTok")).toBe("tiktok");
    expect(cleanRef(" ig ")).toBe("ig");
    expect(cleanRef("wrap")).toBe("wrap");
    expect(cleanRef("tik tok")).toBeNull();
    expect(cleanRef("<script>")).toBeNull();
    expect(cleanRef("a".repeat(31))).toBeNull();
    expect(cleanRef("")).toBeNull();
    expect(cleanRef(null)).toBeNull();
  });
});

describe("remembering the first link", () => {
  it("sets a 30-day cookie for a good ref", () => {
    expect(refCookieToSet("?ref=tiktok", null, true)).toBe("pp_ref=tiktok; Max-Age=2592000; Path=/; SameSite=Lax; Secure");
    expect(refCookieToSet("?x=1&ref=IG", undefined, false)).toBe("pp_ref=ig; Max-Age=2592000; Path=/; SameSite=Lax");
  });

  it("sets nothing for no ref, a bad ref, or when one is already remembered (first visit wins)", () => {
    expect(refCookieToSet("", null, true)).toBeNull();
    expect(refCookieToSet("?ref=bad word", null, true)).toBeNull();
    expect(refCookieToSet("?ref=fb", "tiktok", true)).toBeNull();
    expect(refCookieToSet("?ref=fb", "not valid!", true)).toBe("pp_ref=fb; Max-Age=2592000; Path=/; SameSite=Lax; Secure");
  });

  it("reads it back out of a Cookie header among other cookies", () => {
    expect(refFromCookieHeader("a=1; pp_ref=tiktok; b=2")).toBe("tiktok");
    expect(refFromCookieHeader("a=1")).toBeNull();
    expect(refFromCookieHeader(null)).toBeNull();
    expect(refFromCookieHeader("pp_ref=%3Cscript%3E")).toBeNull();
  });
});
