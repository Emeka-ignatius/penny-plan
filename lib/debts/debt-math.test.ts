import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeDebt, summarise, type DebtFigures } from "./debt-math";

const FIXTURE = path.join(process.cwd(), "test", "fixtures", "debt-math.v1.json");
const raw = readFileSync(FIXTURE);

type Figures = Omit<DebtFigures, "clearedAt"> & { clearedAt: string | null };
const fixture = JSON.parse(raw.toString("utf8")) as {
  cases: { name: string; debt: { initialKobo: number; forgivenAt: string | null }; increases: number[]; repayments: { amountKobo: number; occurredAt: string }[]; expect: Figures }[];
  summaries: { name: string; figures: Figures[]; expect: ReturnType<typeof summarise> }[];
};
const date = (iso: string | null) => (iso ? new Date(iso) : null);

describe("debt maths on the shared fixture (the API must give the same answers)", () => {
  it("the fixture matches its recorded checksum (the API repo must hold a byte-identical copy)", () => {
    const recorded = readFileSync(FIXTURE.replace(".json", ".sha256"), "utf8").trim();
    expect(createHash("sha256").update(raw).digest("hex")).toBe(recorded);
  });

  it.each(fixture.cases.map((c) => [c.name, c] as const))("%s", (_name, c) => {
    const figures = computeDebt(
      { initialKobo: c.debt.initialKobo, forgivenAt: date(c.debt.forgivenAt) },
      c.increases,
      c.repayments.map((r) => ({ amountKobo: r.amountKobo, occurredAt: new Date(r.occurredAt) })),
    );
    expect(figures).toEqual({ ...c.expect, clearedAt: date(c.expect.clearedAt) });
  });

  it.each(fixture.summaries.map((s) => [s.name, s] as const))("summary: %s", (_name, s) => {
    expect(summarise(s.figures.map((f) => ({ ...f, clearedAt: date(f.clearedAt) })))).toEqual(s.expect);
  });
});
