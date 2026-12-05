import { NextResponse } from "next/server";
import { ASSUMPTIONS_NOTE, FACTORS, OTHER_ALLOWANCE_KG_PER_YD3 } from "@/lib/carbon/factors";
import { NYS_LIMITS } from "@/lib/carbon/limits";

export function GET() {
  return NextResponse.json({
    factors: FACTORS,
    limits: NYS_LIMITS,
    other_allowance: OTHER_ALLOWANCE_KG_PER_YD3,
    note: ASSUMPTIONS_NOTE,
  });
}
