import { describe, expect, it, vi } from "vitest";
import { shareMessage, shareOrSavePicture, shareUrl, statusImagePath } from "./wrap-share";

const file = () => new File(["x"], "wrap.png", { type: "image/png" });

describe("the links", () => {
  it("tags a shared link as coming from a wrap, however the address ends", () => {
    expect(shareUrl("https://www.pennyplan.com.ng", "abc")).toBe("https://www.pennyplan.com.ng/w/abc?ref=wrap");
    expect(shareUrl("https://www.pennyplan.com.ng/", "abc")).toBe("https://www.pennyplan.com.ng/w/abc?ref=wrap");
  });

  it("points the picture at this site, by the same secret", () => {
    expect(statusImagePath("abc")).toBe("/w/abc/status");
  });

  it("puts the counts first and the invitation after", () => {
    expect(shareMessage("I showed up on 24 of 30 days in October with PennyPlan.", "Know someone whose salary disappears? Try PennyPlan.")).toBe(
      "I showed up on 24 of 30 days in October with PennyPlan. Know someone whose salary disappears? Try PennyPlan.",
    );
  });
});

describe("sharing the picture", () => {
  it("hands it to the share sheet when the phone can share files", async () => {
    const share = vi.fn(async () => undefined);
    const save = vi.fn();
    const outcome = await shareOrSavePicture(file(), "hello", { share, canShare: () => true }, save);
    expect(outcome).toBe("shared");
    expect(share).toHaveBeenCalledOnce();
    expect(save).not.toHaveBeenCalled();
  });

  it("saves it when the browser cannot share files", async () => {
    const save = vi.fn();
    expect(await shareOrSavePicture(file(), "hello", {}, save)).toBe("saved");
    expect(await shareOrSavePicture(file(), "hello", { share: async () => undefined, canShare: () => false }, save)).toBe("saved");
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("does nothing more when the person closes the share sheet", async () => {
    const save = vi.fn();
    const closed = Object.assign(new Error("closed"), { name: "AbortError" });
    expect(await shareOrSavePicture(file(), "hello", { share: async () => Promise.reject(closed), canShare: () => true }, save)).toBe("cancelled");
    expect(save).not.toHaveBeenCalled();
  });

  it("saves it when the share sheet fails for another reason, so the picture is never lost", async () => {
    const save = vi.fn();
    expect(await shareOrSavePicture(file(), "hello", { share: async () => Promise.reject(new Error("nope")), canShare: () => true }, save)).toBe("saved");
    expect(save).toHaveBeenCalledOnce();
  });
});
