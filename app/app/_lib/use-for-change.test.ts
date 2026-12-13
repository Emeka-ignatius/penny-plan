import { describe, expect, it } from "vitest";
import { planUseForChange } from "./use-for-change";

describe("changing what you use PennyPlan for", () => {
  it("asks whether to turn the business off when choosing My spending with it on", () => {
    expect(planUseForChange("PERSONAL", "on")).toEqual({ kind: "ask-off" });
  });

  it("just saves My spending when there is no business running", () => {
    expect(planUseForChange("PERSONAL", "none")).toEqual({ kind: "save", useFor: "PERSONAL" });
    expect(planUseForChange("PERSONAL", "paused")).toEqual({ kind: "save", useFor: "PERSONAL" });
  });

  it("sends someone with no business to make one, before anything is saved", () => {
    expect(planUseForChange("BUSINESS", "none")).toEqual({ kind: "create", useFor: "BUSINESS" });
    expect(planUseForChange("BOTH", "none")).toEqual({ kind: "create", useFor: "BOTH" });
  });

  it("asks before turning a business on again", () => {
    expect(planUseForChange("BUSINESS", "paused")).toEqual({ kind: "ask-resume", useFor: "BUSINESS" });
    expect(planUseForChange("BOTH", "paused")).toEqual({ kind: "ask-resume", useFor: "BOTH" });
  });

  it("saves straight away when the business is already on", () => {
    expect(planUseForChange("BUSINESS", "on")).toEqual({ kind: "save", useFor: "BUSINESS" });
    expect(planUseForChange("BOTH", "on")).toEqual({ kind: "save", useFor: "BOTH" });
  });
});
