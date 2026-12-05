import { applySwap, binderLb, calc, summarize, SWAPS } from "./calc";
import type { CalcResult, Mix, OptimizeResult, SwapId } from "../types";

export interface ScenarioConstraints {
  typeIlAvailable: boolean;
  slagAvailable: boolean;
  flyAshAvailable: boolean;
  keepBinderFixed: boolean;
}

export const DEFAULT_SCENARIO_CONSTRAINTS: ScenarioConstraints = {
  typeIlAvailable: true, slagAvailable: true, flyAshAvailable: true, keepBinderFixed: true,
};

export interface MixScenario {
  swaps: SwapId[];
  after: CalcResult;
  binderChangeLb: number;
  reductionPct: number;
  exclusions: string[];
}

const SWAP_NAMES: Record<SwapId, string> = {
  type_il: "Type IL",
  flyash_30: "Fly ash",
  slag_40: "Slag",
  trim_overdesign: "Trim cement",
};

export const scenarioName = (scenario: MixScenario) => scenario.swaps.map((swap) => SWAP_NAMES[swap]).join(" + ");

const baseOptions: SwapId[][] = [
  [], ["type_il"], ["flyash_30"], ["slag_40"], ["type_il", "flyash_30"], ["type_il", "slag_40"],
];

// Compare one supplementary material at a time, with optional Type IL and cement trimming.
const options = [
  ...baseOptions.slice(1),
  ...baseOptions.map((swaps): SwapId[] => ["trim_overdesign", ...swaps]),
];

function binderSignature(mix: Mix) {
  return JSON.stringify([mix.cement_type, mix.cement_lb, mix.slag_lb, mix.flyash_lb, mix.silica_fume_lb]);
}

export function compareScenarios(before: CalcResult, constraints: ScenarioConstraints) {
  const baseline = before.mix;
  const seen = new Set([binderSignature(baseline)]);
  const scenarios: MixScenario[] = [];

  for (const option of options) {
    let mix = baseline;
    const swaps: SwapId[] = [];
    for (const swap of option) {
      const next = applySwap(mix, swap);
      if (binderSignature(next) === binderSignature(mix)) continue;
      mix = next;
      swaps.push(swap);
    }

    const signature = binderSignature(mix);
    if (seen.has(signature)) continue;
    seen.add(signature);

    const after = calc(mix);
    if (after.gwp.total_kg_per_yd3 >= before.gwp.total_kg_per_yd3) continue;

    const binderChangeLb = binderLb(mix) - binderLb(baseline);
    const exclusions = [];
    if (!constraints.typeIlAvailable && swaps.includes("type_il")) exclusions.push("Type IL unavailable");
    if (!constraints.slagAvailable && mix.slag_lb > baseline.slag_lb) exclusions.push("Slag unavailable");
    if (!constraints.flyAshAvailable && mix.flyash_lb > baseline.flyash_lb) exclusions.push("Fly ash unavailable");
    if (constraints.keepBinderFixed && Math.abs(binderChangeLb) > 1e-6) exclusions.push("Changes total binder");
    const { reduction_pct: reductionPct } = summarize(before, after, swaps);
    scenarios.push({ swaps, after, binderChangeLb, reductionPct, exclusions });
  }

  scenarios.sort((a, b) => a.after.gwp.total_kg_per_yd3 - b.after.gwp.total_kg_per_yd3 || a.swaps.length - b.swaps.length);
  return {
    eligible: scenarios.filter((scenario) => scenario.exclusions.length === 0),
    excluded: scenarios.filter((scenario) => scenario.exclusions.length > 0),
  };
}

export function scenarioResult(before: CalcResult, scenario: MixScenario): OptimizeResult {
  const { after, swaps } = scenario;
  const estimate = after.gwp.total_kg_per_yd3;
  const limit = after.compliance.limit_kg_per_yd3;
  const comparison = estimate === limit ? "at" : after.compliance.pass ? "below" : "above";
  const message = `${scenarioName(scenario)} estimates ${estimate} kg CO₂e/yd³, ${comparison} the ${limit} benchmark.`;
  return {
    before,
    after,
    swaps_applied: swaps,
    ...summarize(before, after, swaps),
    explanation: `${message} ${swaps.map((swap) => SWAPS[swap].tradeoff).join(" ")} Engineering review and trial batches are required.`,
    steps: [{ kind: "tool_result", message }],
    source: "deterministic",
  };
}
