import { describe, expect, it } from "vitest";
import { fitWithin, isAcceptedType, MAX_SIDE } from "./receipt-photo";

describe("the size a photo is drawn at", () => {
  it("shrinks a big photo so the long side is 1600, keeping its shape", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 }); // a phone held upright
    expect(fitWithin(12000, 9000)).toEqual({ width: 1600, height: 1200 });
  });

  it("never makes a small photo bigger", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(MAX_SIDE, 900)).toEqual({ width: 1600, height: 900 });
  });

  it("copes with a very thin photo and with nonsense sizes", () => {
    expect(fitWithin(10000, 10)).toEqual({ width: 1600, height: 2 });
    expect(fitWithin(10000, 1).height).toBeGreaterThanOrEqual(1);
    expect(fitWithin(0, 100)).toEqual({ width: 0, height: 0 });
    expect(fitWithin(-5, 100)).toEqual({ width: 0, height: 0 });
    expect(fitWithin(Number.NaN, 100)).toEqual({ width: 0, height: 0 });
  });
});

describe("which pictures the server takes as they are", () => {
  it("takes JPEG, PNG and WebP", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) expect(isAcceptedType(type)).toBe(true);
  });
  it("does not take an iPhone's HEIC, a GIF, or a document", () => {
    for (const type of ["image/heic", "image/heif", "image/gif", "application/pdf", "", "image/jpeg2000"]) expect(isAcceptedType(type)).toBe(false);
  });
});
