import { describe, expect, it } from "vitest";
import { statementProblem, statementRequest } from "./statement";

describe("asking for a statement", () => {
  it("sends just the period for a named one", () => {
    expect(statementRequest("LAST_WEEK", "2026-01-01", "")).toEqual({ body: { period: "LAST_WEEK" } });
  });

  it("needs both dates, in order, within a year, for own dates", () => {
    expect(statementRequest("CUSTOM", "2026-11-01", "")).toEqual({ problem: "pickDates" });
    expect(statementRequest("CUSTOM", "2026-11-10", "2026-11-01")).toEqual({ problem: "datesOrder" });
    expect(statementRequest("CUSTOM", "2025-01-01", "2026-11-01")).toEqual({ problem: "datesOrder" });
    expect(statementRequest("CUSTOM", "2026-11-01", "2026-11-01")).toEqual({ body: { period: "CUSTOM", from: "2026-11-01", to: "2026-11-01" } });
  });

  it("explains the server's reasons, and leaves the rest to the usual messages", () => {
    expect(statementProblem({ details: { reason: "STATEMENT_LIMIT" } })).toBe("limit");
    expect(statementProblem({ details: { reason: "SOMETHING_ELSE" } })).toBeNull();
    expect(statementProblem(new Error("x"))).toBeNull();
  });
});
