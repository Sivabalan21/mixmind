import { describe, expect, it } from "vitest";
import { citywideImpact } from "./impact";

describe("citywideImpact", () => {
  it("scales savings per cubic yard to annual tonnes and passenger-car equivalents", () => {
    const result = citywideImpact(46.5);

    expect(result.yd3_assumed).toBe(1_000_000);
    expect(result.tonnes_saved).toBe(46_500);
    expect(result.cars_equivalent).toBeCloseTo(10_108.69565, 5);
  });

  it("reports zero impact for zero savings", () => {
    expect(citywideImpact(0)).toEqual({ yd3_assumed: 1_000_000, tonnes_saved: 0, cars_equivalent: 0 });
  });
});
