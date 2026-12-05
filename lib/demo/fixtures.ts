import type { ExtractResult, Mix } from "../types";

// Overdesigned 4000 psi straight-portland mix: lands OVER the 360 limit -> red gauge for the demo.
export const DEMO_OVERDESIGNED: Mix = {
  name: "Demo: overdesigned 4000 psi ready-mix",
  strength_psi: 4000,
  cement_type: "I/II",
  cement_lb: 820,
  slag_lb: 0,
  flyash_lb: 0,
  silica_fume_lb: 0,
  water_lb: 330,
  coarse_agg_lb: 1800,
  fine_agg_lb: 1250,
  admixtures: ["water reducer"],
};

// Typical 4000 psi mix with 20% fly ash: legal but above regional average (the "legal but dirtier" story).
export const DEMO_TYPICAL: Mix = {
  name: "Demo: typical 4000 psi with 20% fly ash",
  strength_psi: 4000,
  cement_type: "I/II",
  cement_lb: 520,
  slag_lb: 0,
  flyash_lb: 130,
  silica_fume_lb: 0,
  water_lb: 290,
  coarse_agg_lb: 1850,
  fine_agg_lb: 1300,
  admixtures: ["water reducer", "air entrainer"],
};

export const DEMO_CANOE: Mix = {
  name: "Demo: lightweight canoe concrete",
  strength_psi: 2500,
  cement_type: "I/II",
  cement_lb: 700,
  slag_lb: 0,
  flyash_lb: 100,
  silica_fume_lb: 60,
  water_lb: 330,
  coarse_agg_lb: 0,
  fine_agg_lb: 1100,
  admixtures: ["microspheres", "superplasticizer", "latex"],
  notes: "Lightweight canoe concrete — strength-class table may not apply",
};

export const DEMO_MIXES = [DEMO_OVERDESIGNED, DEMO_TYPICAL, DEMO_CANOE];

export const DEMO_EXTRACT: ExtractResult = {
  mix: DEMO_OVERDESIGNED,
  confidence: "high",
  warnings: [],
  source: "demo",
};

export const isDemoMode = () => process.env.DEMO_MODE === "1" || !process.env.OPENAI_API_KEY;
