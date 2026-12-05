import { NextResponse } from "next/server";
import { calc } from "@/lib/carbon/calc";
import type { Mix } from "@/lib/types";

// POST { mix: Mix } -> CalcResult. Deterministic, no API key needed. Owned by P1.
export async function POST(req: Request) {
  const { mix } = (await req.json()) as { mix: Mix };
  return NextResponse.json(calc(mix));
}
