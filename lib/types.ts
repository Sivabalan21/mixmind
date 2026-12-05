// SHARED CONTRACTS — owned by P1. Other branches must NOT change these without telling the team.
// Units: every mix quantity is in lb per cubic yard (lb/yd3) as printed on US mix sheets.
// Every carbon number is in kg CO2e per cubic yard (kg/yd3). Never use m3 anywhere.

export type CementType = "I" | "II" | "I/II" | "IL";

export interface Mix {
  name?: string;
  strength_psi: number; // specified compressive strength f'c
  cement_type: CementType;
  cement_lb: number; // portland or Type IL cement
  slag_lb: number;
  flyash_lb: number;
  silica_fume_lb: number;
  water_lb: number;
  coarse_agg_lb: number;
  fine_agg_lb: number;
  admixtures: string[];
  notes?: string;
}

export interface MaterialLine {
  material: string;
  kg: number; // mass in kg per yd3
  factor: number; // kg CO2e per kg
  kg_co2e: number;
  source: string;
}

export interface GwpBreakdown {
  total_kg_per_yd3: number;
  lines: MaterialLine[];
  assumption_kg_per_yd3: number; // fixed allowance for aggregates, water, admixtures, batching, transport
}

export interface ComplianceResult {
  strength_class: string; // e.g. "3001-4000 psi"
  limit_kg_per_yd3: number; // NYS Buy Clean legal limit
  regional_avg_kg_per_yd3: number; // limit / 1.5
  gwp_kg_per_yd3: number;
  pass: boolean;
  margin_kg: number; // limit - gwp (negative = over)
  margin_pct: number; // margin as % of limit
  vs_avg_pct: number; // % above (+) or below (-) the regional average
}

export type SwapId = "type_il" | "flyash_30" | "slag_40" | "trim_overdesign";

export interface CalcResult {
  mix: Mix;
  gwp: GwpBreakdown;
  compliance: ComplianceResult;
}

export interface ExtractResult {
  mix: Mix;
  confidence: "high" | "medium" | "low";
  warnings: string[];
  source: "vision" | "text" | "demo";
}

export interface OptimizeStep {
  kind: "thought" | "tool_call" | "tool_result" | "final";
  message: string;
  data?: unknown;
}

export interface OptimizeResult {
  before: CalcResult;
  after: CalcResult;
  swaps_applied: SwapId[];
  reduction_pct: number;
  tonnes_saved_per_1000_yd3: number;
  explanation: string; // plain English, 2-3 sentences, read aloud by the UI
  tradeoffs: string[];
  steps: OptimizeStep[];
  source: "agent" | "deterministic" | "demo";
}
