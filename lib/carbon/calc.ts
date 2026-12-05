// Deterministic carbon engine. The LLM NEVER computes numbers; it calls these functions.
import type { CalcResult, ComplianceResult, GwpBreakdown, MaterialLine, Mix, OptimizeResult, SwapId } from "../types";
import { FACTORS, LB_TO_KG, OTHER_ALLOWANCE_KG_PER_YD3 } from "./factors";
import { tierFor } from "./limits";

const r1 = (n: number) => Math.round(n * 10) / 10;

function line(material: keyof typeof FACTORS, lb: number): MaterialLine {
  const f = FACTORS[material];
  const kg = lb * LB_TO_KG;
  return { material: f.label, kg: r1(kg), factor: f.value, kg_co2e: r1(kg * f.value), source: f.source };
}

export function calcGwp(mix: Mix): GwpBreakdown {
  const lines: MaterialLine[] = [
    line(mix.cement_type === "IL" ? "type_il" : "portland", mix.cement_lb),
    line("slag", mix.slag_lb),
    line("flyash", mix.flyash_lb),
    line("silica_fume", mix.silica_fume_lb),
  ].filter((l) => l.kg > 0);
  const total = lines.reduce((s, l) => s + l.kg_co2e, 0) + OTHER_ALLOWANCE_KG_PER_YD3;
  return { total_kg_per_yd3: r1(total), lines, assumption_kg_per_yd3: OTHER_ALLOWANCE_KG_PER_YD3 };
}

export function checkCompliance(mix: Mix, gwp = calcGwp(mix)): ComplianceResult {
  const tier = tierFor(mix.strength_psi);
  const avg = tier.limit / 1.5;
  const g = gwp.total_kg_per_yd3;
  return {
    strength_class: tier.label,
    limit_kg_per_yd3: tier.limit,
    regional_avg_kg_per_yd3: r1(avg),
    gwp_kg_per_yd3: g,
    pass: g <= tier.limit,
    margin_kg: r1(tier.limit - g),
    margin_pct: r1(((tier.limit - g) / tier.limit) * 100),
    vs_avg_pct: r1(((g - avg) / avg) * 100),
  };
}

export function calc(mix: Mix): CalcResult {
  const gwp = calcGwp(mix);
  return { mix, gwp, compliance: checkCompliance(mix, gwp) };
}

const cementitious = (m: Mix) => m.cement_lb + m.slag_lb + m.flyash_lb + m.silica_fume_lb;

export const SWAPS: Record<SwapId, { label: string; tradeoff: string }> = {
  type_il: {
    label: "Switch Type I/II cement to Type IL (portland-limestone)",
    tradeoff: "Type IL is a drop-in replacement in most specs; confirm the project spec allows ASTM C595 IL.",
  },
  flyash_30: {
    label: "Replace 30% of cementitious material with fly ash",
    tradeoff: "Slower early strength; fly ash supply is shrinking as coal plants close.",
  },
  slag_40: {
    label: "Replace 40% of cementitious material with slag cement",
    tradeoff: "Slower early strength and longer cold-weather curing; needs trial batches.",
  },
  trim_overdesign: {
    label: "Trim overdesign: remove 77 lb/yd3 of excess cement",
    tradeoff: "Requires strength history showing the mix consistently beats spec; verify with maturity sensors.",
  },
};

export function applySwap(mix: Mix, swap: SwapId): Mix {
  const m = { ...mix, admixtures: [...mix.admixtures] };
  const total = cementitious(m);
  switch (swap) {
    case "type_il":
      m.cement_type = "IL";
      break;
    case "flyash_30": {
      const target = 0.3 * total;
      m.cement_lb = Math.max(0, m.cement_lb - Math.max(0, target - m.flyash_lb));
      m.flyash_lb = Math.max(m.flyash_lb, target);
      break;
    }
    case "slag_40": {
      const target = 0.4 * total;
      m.cement_lb = Math.max(0, m.cement_lb - Math.max(0, target - m.slag_lb));
      m.slag_lb = Math.max(m.slag_lb, target);
      break;
    }
    case "trim_overdesign":
      m.cement_lb = Math.max(0, m.cement_lb - 77);
      break;
  }
  m.cement_lb = Math.round(m.cement_lb);
  m.slag_lb = Math.round(m.slag_lb);
  m.flyash_lb = Math.round(m.flyash_lb);
  return m;
}

export function applySwaps(mix: Mix, swaps: SwapId[]): Mix {
  return swaps.reduce(applySwap, mix);
}

// Deterministic fallback optimizer: tries sensible combos, returns lowest GWP. Used when no API key / agent fails.
const CANDIDATES: SwapId[][] = [
  ["type_il"],
  ["flyash_30"],
  ["slag_40"],
  ["trim_overdesign"],
  ["type_il", "slag_40"],
  ["type_il", "flyash_30"],
  ["trim_overdesign", "type_il", "slag_40"],
];

export function summarize(before: CalcResult, after: CalcResult, swaps: SwapId[]) {
  const b = before.compliance.gwp_kg_per_yd3;
  const a = after.compliance.gwp_kg_per_yd3;
  return {
    reduction_pct: r1(((b - a) / b) * 100),
    tonnes_saved_per_1000_yd3: r1(((b - a) * 1000) / 1000),
    tradeoffs: swaps.map((s) => SWAPS[s].tradeoff),
  };
}

export function optimizeDeterministic(mix: Mix): OptimizeResult {
  const before = calc(mix);
  let best = { swaps: [] as SwapId[], res: before };
  for (const swaps of CANDIDATES) {
    // Prefer fewer changes unless they save >5% more
    const res = calc(applySwaps(mix, swaps));
    if (res.compliance.gwp_kg_per_yd3 < best.res.compliance.gwp_kg_per_yd3 * 0.95 || best.swaps.length === 0) {
      if (res.compliance.gwp_kg_per_yd3 < best.res.compliance.gwp_kg_per_yd3) best = { swaps, res };
    }
  }
  const s = summarize(before, best.res, best.swaps);
  return {
    before,
    after: best.res,
    swaps_applied: best.swaps,
    ...s,
    explanation:
      `${best.swaps.map((x) => SWAPS[x].label).join(", then ")} cuts this mix by about ${Math.round(s.reduction_pct)}% ` +
      `to ${best.res.compliance.gwp_kg_per_yd3} kg CO2e per cubic yard, ${best.res.compliance.pass ? "passing" : "still failing"} ` +
      `New York's ${best.res.compliance.limit_kg_per_yd3} limit.`,
    steps: CANDIDATES.map((c) => ({
      kind: "tool_result" as const,
      message: `Tried ${c.join(" + ")}: ${calc(applySwaps(mix, c)).compliance.gwp_kg_per_yd3} kg/yd3`,
    })),
    source: "deterministic",
  };
}
