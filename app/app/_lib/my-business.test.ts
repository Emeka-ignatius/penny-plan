import { describe, expect, it } from "vitest";
import { resolveMyBusiness } from "./my-business";

const ikes = { name: "Ike's Kitchen", startedOn: "2026-09-01", openingCashKobo: null, paused: false };

describe("which business the screens show", () => {
  it("shows the server's business, and the phone's memory does not matter while the server answers", () => {
    expect(resolveMyBusiness({ answer: { business: ikes }, failed: false, saved: { business: { ...ikes, name: "Old name" } } })).toEqual({ status: "on", business: ikes });
    expect(resolveMyBusiness({ answer: { business: null }, failed: false, saved: { business: ikes } })).toEqual({ status: "off" }); // turned off or deleted elsewhere
  });

  it("is a turned-off business when the server says paused", () => {
    expect(resolveMyBusiness({ answer: { business: { ...ikes, paused: true } }, failed: false, saved: undefined })).toEqual({ status: "paused", business: { ...ikes, paused: true } });
  });

  it("waits while the server has not answered, and does not show the remembered business first", () => {
    expect(resolveMyBusiness({ answer: undefined, failed: false, saved: { business: ikes } })).toEqual({ status: "loading" });
    expect(resolveMyBusiness({ answer: undefined, failed: false, saved: undefined })).toEqual({ status: "loading" });
  });

  it("with no signal, uses what the phone remembers, so the business opens offline", () => {
    expect(resolveMyBusiness({ answer: undefined, failed: true, saved: { business: ikes } })).toEqual({ status: "on", business: ikes });
    expect(resolveMyBusiness({ answer: undefined, failed: true, saved: { business: { ...ikes, paused: true } } })).toMatchObject({ status: "paused" });
  });

  it("with no signal and nothing remembered, there is no business to show (and nobody else's is ever guessed)", () => {
    expect(resolveMyBusiness({ answer: undefined, failed: true, saved: null })).toEqual({ status: "off" });
    expect(resolveMyBusiness({ answer: undefined, failed: true, saved: { business: null } })).toEqual({ status: "off" });
  });

  it("with no signal while the phone's memory is still being read, waits", () => {
    expect(resolveMyBusiness({ answer: undefined, failed: true, saved: undefined })).toEqual({ status: "loading" });
  });
});
