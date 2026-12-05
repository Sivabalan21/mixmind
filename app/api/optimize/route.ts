import { NextResponse } from "next/server";
import { optimizeDeterministic } from "@/lib/carbon/calc";
import type { Mix } from "@/lib/types";

// POST { mix: Mix } -> OptimizeResult.
// STUB: deterministic optimizer. P3 replaces with the OpenAI agent in lib/ai/agent.ts (keep this as fallback).
export async function POST(req: Request) {
  const { mix } = (await req.json()) as { mix: Mix };
  return NextResponse.json(optimizeDeterministic(mix));
}
