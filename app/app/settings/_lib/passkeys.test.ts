import { describe, expect, it } from "vitest";
import { passkeyCopy } from "@/lib/messages/passkey-copy";
import { addedOn, describePasskey } from "./passkeys";

describe("addedOn", () => {
  it("writes a short date, and nothing for a missing or unreadable one", () => {
    expect(addedOn("2026-10-21T10:00:00.000Z")).toMatch(/21 Oct 2026/);
    expect(addedOn(null)).toBeNull();
    expect(addedOn("not a date")).toBeNull();
  });
});

describe("describePasskey", () => {
  it("uses the saved name, or a plain one", () => {
    expect(describePasskey({ name: "This phone", backedUp: false, createdAt: null }, passkeyCopy).title).toBe("This phone");
    expect(describePasskey({ name: null, backedUp: false, createdAt: null }, passkeyCopy).title).toBe("Fingerprint or face");
    expect(describePasskey({ name: "  ", backedUp: false, createdAt: null }, passkeyCopy).title).toBe("Fingerprint or face");
  });

  it("says when it was added, and when it also works on other devices", () => {
    const d = describePasskey({ name: "This phone", backedUp: true, createdAt: "2026-10-21T10:00:00.000Z" }, passkeyCopy);
    expect(d.detail).toContain("Added");
    expect(d.detail).toContain("Also works on your other devices");
    expect(describePasskey({ name: "x", backedUp: false, createdAt: null }, passkeyCopy).detail).toBe("");
  });
});
