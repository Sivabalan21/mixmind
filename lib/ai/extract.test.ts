import { describe, expect, it } from "vitest";
import { DEMO_EXTRACT } from "../demo/fixtures";
import { kilogramsPerCubicMeterToPoundsPerCubicYard, sanityCheck } from "./extract";

describe("sanityCheck", () => {
  it("accepts the demo mix and inclusive endpoints", () => {
    expect(sanityCheck(DEMO_EXTRACT)).toEqual(DEMO_EXTRACT);
    for (const [cement_lb, water_lb] of [[300, 75], [1200, 840]]) {
      const result = { ...DEMO_EXTRACT, mix: { ...DEMO_EXTRACT.mix, cement_lb, water_lb } };
      expect(sanityCheck(result)).toEqual(result);
    }
  });

  it("counts supplementary cementitious materials in the total", () => {
    const result = {
      ...DEMO_EXTRACT,
      mix: { ...DEMO_EXTRACT.mix, cement_lb: 200, slag_lb: 100, flyash_lb: 80, silica_fume_lb: 20, water_lb: 200 },
    };
    expect(sanityCheck(result)).toEqual(result);
  });

  it("adds warnings and lowers confidence when either range is exceeded", () => {
    const result = sanityCheck({
      ...DEMO_EXTRACT,
      mix: { ...DEMO_EXTRACT.mix, cement_lb: 0, water_lb: 0 },
      warnings: ["Existing warning"],
    });
    expect(result.confidence).toBe("low");
    expect(result.warnings).toEqual([
      "Existing warning",
      expect.stringContaining("Total cementitious"),
      expect.stringContaining("Water-to-cementitious"),
    ]);
  });
});

it("converts kg/m³ to lb/yd³ with the specified factor", () => {
  expect(kilogramsPerCubicMeterToPoundsPerCubicYard(0)).toBe(0);
  expect(kilogramsPerCubicMeterToPoundsPerCubicYard(100)).toBeCloseTo(168.56);
});
