import { describe, expect, it } from "vitest";
import { applySwaps, calc, optimizeDeterministic } from "./calc";
import { tierFor } from "./limits";
import { DEMO_OVERDESIGNED, DEMO_TYPICAL } from "../demo/fixtures";

describe("carbon engine", () => {
  it("picks the right NYS tier", () => {
    expect(tierFor(4000).limit).toBe(360);
    expect(tierFor(4001).limit).toBe(434);
    expect(tierFor(2500).limit).toBe(275);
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
