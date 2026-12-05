import { describe, expect, it } from "vitest";
import { DEMO_OVERDESIGNED } from "../demo/fixtures";
import { applySwap, binderLb, calc } from "./calc";
import { compareScenarios, scenarioResult, type ScenarioConstraints } from "./scenarios";

const fixed: ScenarioConstraints = {
  typeIlAvailable: true, slagAvailable: true, flyAshAvailable: true, keepBinderFixed: true,
};
const before = calc(DEMO_OVERDESIGNED);

describe("constraint-based scenario comparison", () => {
  it("ranks options by GWP and keeps the original binder and strength fixed by default", () => {
    const { eligible, excluded } = compareScenarios(before, fixed);

    expect(eligible[0].swaps).toEqual(["type_il", "slag_40"]);
    expect(eligible.map(({ after }) => after.gwp.total_kg_per_yd3)).toEqual(
      eligible.map(({ after }) => after.gwp.total_kg_per_yd3).sort((a, b) => a - b),
    );
    for (const { after } of eligible) {
      expect(binderLb(after.mix)).toBe(binderLb(before.mix));
      expect(after.mix.strength_psi).toBe(before.mix.strength_psi);
    }
    expect(excluded).toContainEqual(expect.objectContaining({ exclusions: ["Changes total binder"] }));
  });

  it("reranks when materials are unavailable and gives a reason for excluded options", () => {
    const { eligible, excluded } = compareScenarios(before, { ...fixed, slagAvailable: false });
    expect(eligible[0].swaps).toEqual(["type_il", "flyash_30"]);
    expect(eligible.every(({ after }) => after.mix.slag_lb === before.mix.slag_lb)).toBe(true);
    expect(excluded).toContainEqual(expect.objectContaining({ exclusions: ["Slag unavailable"] }));

    const typeIlOnly = compareScenarios(before, { ...fixed, slagAvailable: false, flyAshAvailable: false });
    expect(typeIlOnly.eligible.map(({ swaps }) => swaps)).toEqual([["type_il"]]);
    const noChanges = compareScenarios(before, {
      ...fixed, slagAvailable: false, flyAshAvailable: false, typeIlAvailable: false,
    });
    expect(noChanges.eligible).toEqual([]);
  });

  it("retains existing materials when availability blocks additions", () => {
    const mix = { ...before.mix, slag_lb: 100, flyash_lb: 65 };
    const { eligible } = compareScenarios(calc(mix), { ...fixed, slagAvailable: false, flyAshAvailable: false });

    expect(eligible[0].after.mix).toMatchObject({ slag_lb: 100, flyash_lb: 65, cement_type: "IL" });
  });

  it("adds and selects trim scenarios only when binder changes are permitted", () => {
    const { eligible } = compareScenarios(before, { ...fixed, keepBinderFixed: false });
    const best = eligible[0];

    expect(best.swaps).toEqual(["trim_overdesign", "type_il", "slag_40"]);
    expect(best.binderChangeLb).toBe(-77);
    expect(scenarioResult(before, best)).toMatchObject({
      source: "deterministic",
      after: { gwp: { total_kg_per_yd3: 215.8 } },
      swaps_applied: best.swaps,
    });
  });

  it.each(["flyash_30", "slag_40"] as const)("caps %s at the available cement and preserves fractional binder mass", (swap) => {
    const mix = { ...before.mix, cement_lb: 10.25, slag_lb: 30.4, flyash_lb: 24.3, silica_fume_lb: 350.6 };
    const changed = applySwap(mix, swap);

    expect(changed.cement_lb).toBe(0);
    expect(binderLb(changed)).toBeCloseTo(binderLb(mix), 9);
    expect(mix.cement_lb).toBe(10.25);
  });
});
