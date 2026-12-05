// ASSUMPTION: annual concrete volume for NYC sidewalks and capital projects.
export const NYC_CONCRETE_YD3_PER_YEAR = 1_000_000;

// ASSUMPTION: typical passenger vehicle emissions per year, in metric tonnes of CO2 (US EPA).
export const PASSENGER_CAR_TONNES_CO2_PER_YEAR = 4.6;

export function citywideImpact(kgSavedPerYd3: number) {
  const tonnesSaved = (kgSavedPerYd3 * NYC_CONCRETE_YD3_PER_YEAR) / 1_000;

  return {
    yd3_assumed: NYC_CONCRETE_YD3_PER_YEAR,
    tonnes_saved: tonnesSaved,
    cars_equivalent: tonnesSaved / PASSENGER_CAR_TONNES_CO2_PER_YEAR,
  };
}
