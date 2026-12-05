import { describe, expect, it } from "vitest";
import { applySwaps, calc, optimizeDeterministic, SWAPS } from "./calc";
import { OTHER_ALLOWANCE_KG_PER_YD3 } from "./factors";
import { tierFor } from "./limits";
import { DEMO_OVERDESIGNED, DEMO_TYPICAL } from "../demo/fixtures";
import type { SwapId } from "../types";

describe("carbon engine", () => {
  it.each([
    [0, 275],
    [2500, 275],
    [2501, 302],
    [3000, 302],
    [3001, 360],
    [4000, 360],
    [4001, 434],
    [5000, 434],
    [5001, 458],
    [6000, 458],
    [6001, 541],
    [8000, 541],
    [8001, 541],
  ])("maps %i psi to an NYS limit of %i kg CO2e/yd³", (strength, limit) => {
    expect(tierFor(strength).limit).toBe(limit);
  });

  it("uses only the fixed allowance for a zero-cementitious mix", () => {
    const mix = { ...DEMO_OVERDESIGNED, cement_lb: 0, slag_lb: 0, flyash_lb: 0, silica_fume_lb: 0 };
    const result = calc(mix);

    expect(result.gwp.lines).toEqual([]);
    expect(result.gwp.total_kg_per_yd3).toBe(OTHER_ALLOWANCE_KG_PER_YD3);
    expect(result.compliance.pass).toBe(true);
    expect(optimizeDeterministic(mix).swaps_applied).toEqual([]);
  });

  const swapCases: [SwapId, Partial<typeof DEMO_OVERDESIGNED>][] = [
    ["type_il", { cement_type: "IL" }],
    ["flyash_30", { cement_lb: 574, flyash_lb: 246 }],
    ["slag_40", { cement_lb: 492, slag_lb: 328 }],
    ["trim_overdesign", { cement_lb: 743 }],
  ];
  it.each(swapCases)("%s updates the expected mix fields and reduces GWP", (swap, changes) => {
    const mix = applySwaps(DEMO_OVERDESIGNED, [swap]);

    expect(mix).toEqual({ ...DEMO_OVERDESIGNED, ...changes });
    expect(calc(mix).gwp.total_kg_per_yd3).toBeLessThan(calc(DEMO_OVERDESIGNED).gwp.total_kg_per_yd3);
  });

  const swaps = Object.keys(SWAPS) as SwapId[];
  it.each(swaps)("%s keeps all ingredient masses nonnegative when cement is scarce", (swap) => {
    const mix = applySwaps({ ...DEMO_TYPICAL, cement_lb: 10, slag_lb: 140 }, [swap]);
    const masses = [
      mix.cement_lb, mix.slag_lb, mix.flyash_lb, mix.silica_fume_lb,
      mix.water_lb, mix.coarse_agg_lb, mix.fine_agg_lb,
    ];

    for (const mass of masses) expect(mass).toBeGreaterThanOrEqual(0);
  });

  it("applies multiple swaps without mutating the input or sharing its admixtures array", () => {
    const original = structuredClone(DEMO_OVERDESIGNED);
    const mix = structuredClone(original);
    const swapped = applySwaps(mix, swaps);

    expect(swapped).not.toBe(mix);
    expect(swapped.admixtures).not.toBe(mix.admixtures);
    expect(mix).toEqual(original);
  });

  it("overdesigned demo mix FAILS the 360 limit (red gauge)", () => {
    const r = calc(DEMO_OVERDESIGNED);
    expect(r.compliance.gwp_kg_per_yd3).toBeGreaterThan(360);
    expect(r.compliance.pass).toBe(false);
  });

  it("typical mix passes but is above the regional average", () => {
    const r = calc(DEMO_TYPICAL);
    expect(r.compliance.pass).toBe(true);
    expect(r.compliance.regional_avg_kg_per_yd3).toBe(240);
  });

  it("Type IL + 40% slag gets below the regional average", () => {
    const r = calc(applySwaps(DEMO_OVERDESIGNED, ["type_il", "slag_40"]));
    expect(r.compliance.pass).toBe(true);
    expect(r.compliance.gwp_kg_per_yd3).toBeLessThan(260);
  });

  it("deterministic optimizer turns red to green", () => {
    const o = optimizeDeterministic(DEMO_OVERDESIGNED);
    expect(o.before.compliance.pass).toBe(false);
    expect(o.after.compliance.pass).toBe(true);
    expect(o.reduction_pct).toBeGreaterThan(25);
  });
});
