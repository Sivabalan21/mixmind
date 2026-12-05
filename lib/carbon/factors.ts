// Emission factors in kg CO2e per kg of material. These are DEMO ASSUMPTIONS, not certification data.
// Shown to judges in the "Sources & assumptions" table.

export const LB_TO_KG = 0.45359237;

export const FACTORS = {
  portland: {
    value: 0.922,
    label: "Portland cement (Type I/II)",
    source: "PCA 2021 industry-average EPD",
  },
  type_il: {
    value: 0.846,
    label: "Portland-limestone cement (Type IL)",
    source: "PCA industry-average EPD",
  },
  slag: {
    value: 0.1466,
    label: "Slag cement",
    source: "Slag Cement Association figure via NRMCA deck (secondhand)",
  },
  flyash: {
    value: 0.0,
    label: "Fly ash",
    source: "NRMCA: no incoming burden, transport only (conservative alt: 0.074)",
  },
  silica_fume: {
    value: 0.0,
    label: "Silica fume",
    source: "Assumption: industrial by-product, no incoming burden",
  },
} as const;

// Fixed allowance for aggregates, water, admixtures, batching and transport (kg CO2e/yd3). ASSUMPTION.
export const OTHER_ALLOWANCE_KG_PER_YD3 = 25;

export const ASSUMPTIONS_NOTE =
  "Decision support only. Emission factors are industry averages; NRMCA v3.2 EPD expired Nov 2024. " +
  "A licensed engineer must sign off, and SCM mixes need trial batches (slower early strength, cold-weather curing).";
