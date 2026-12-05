import { NextResponse } from "next/server";
import { optimizeWithAgent } from "../../../lib/ai/agent";
import { optimizeDeterministic } from "../../../lib/carbon/calc";
import { isDemoMode } from "../../../lib/demo/fixtures";
import type { Mix, OptimizeResult } from "../../../lib/types";

function fallback(mix: Mix): OptimizeResult {
  const result = optimizeDeterministic(mix);
  const replacements: Record<string, string> = {
    type_il: "Type IL", flyash_30: "30% fly ash", slag_40: "40% slag", trim_overdesign: "trim overdesign",
  };
  const label = result.swaps_applied.map((id) => replacements[id]).join(" + ");
  const { gwp_kg_per_yd3: gwp, limit_kg_per_yd3: limit, pass } = result.after.compliance;
  const verdict = pass ? "passes" : "is above";
  return {
    ...result,
    explanation: (label ? label + " brings the estimate to " : "The original mix is estimated at ") +
      gwp + " kg CO₂e per cubic yard, which " + verdict + " the " + limit +
      " limit. An engineer must sign off; confirm early strength and cold-weather curing in trial batches.",
    steps: [
      { kind: "thought", message: "Checking standard swaps with the local calculator." },
      ...result.steps.map((step) => ({
        ...step,
        message: step.message.replace(/type_il|flyash_30|slag_40|trim_overdesign/g, (id) => replacements[id])
          .replace("kg/yd3", "kg CO₂e/yd³"),
      })),
      { kind: "final", message: (label || "Original mix") + ": " + gwp + " kg CO₂e/yd³ (" + verdict + " the " + limit + " limit)" },
    ],
  };
}

function isMix(value: unknown): value is Mix {
  if (!value || typeof value !== "object") return false;
  const mix = value as Mix;
  return ["I", "II", "I/II", "IL"].includes(mix.cement_type) &&
    Array.isArray(mix.admixtures) && mix.admixtures.every((item) => typeof item === "string") &&
    [mix.strength_psi, mix.cement_lb, mix.slag_lb, mix.flyash_lb, mix.silica_fume_lb,
      mix.water_lb, mix.coarse_agg_lb, mix.fine_agg_lb].every((item) => Number.isFinite(item) && item >= 0);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { mix?: unknown } | null;
  if (!isMix(body?.mix)) return NextResponse.json({ error: "A valid mix is required." }, { status: 400 });
  const { mix } = body;
  if (isDemoMode() || !process.env.OPENAI_MODEL) {
    return NextResponse.json(fallback(mix));
  }
  try {
    return NextResponse.json(await optimizeWithAgent(mix, AbortSignal.timeout(25_000)));
  } catch {
    return NextResponse.json(fallback(mix));
  }
}
