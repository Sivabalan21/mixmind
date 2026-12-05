import { NextResponse } from "next/server";
import { DEMO_EXTRACT, isDemoMode } from "@/lib/demo/fixtures";

// POST multipart/form-data { file: image } OR JSON { text: string } -> ExtractResult.
// STUB: returns the demo fixture. P2 replaces with real vision extraction in lib/ai/extract.ts.
export async function POST() {
  if (isDemoMode()) return NextResponse.json(DEMO_EXTRACT);
  return NextResponse.json(DEMO_EXTRACT);
}
