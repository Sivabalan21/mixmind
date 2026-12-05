"use client";
// STUB UI so the app works end-to-end from minute one. P4 replaces this with the real dashboard.
import { useState } from "react";
import type { CalcResult, OptimizeResult } from "@/lib/types";

export default function Home() {
  const [before, setBefore] = useState<CalcResult | null>(null);
  const [opt, setOpt] = useState<OptimizeResult | null>(null);

  async function run() {
    const ex = await fetch("/api/extract", { method: "POST" }).then((r) => r.json());
    const c = await fetch("/api/calc", { method: "POST", body: JSON.stringify({ mix: ex.mix }) }).then((r) => r.json());
    setBefore(c);
    setOpt(null);
  }
  async function optimize() {
    if (!before) return;
    setOpt(await fetch("/api/optimize", { method: "POST", body: JSON.stringify({ mix: before.mix }) }).then((r) => r.json()));
  }

  return (
    <main className="p-8 max-w-2xl mx-auto space-y-4 font-sans">
      <h1 className="text-3xl font-bold">MixMind</h1>
      <p>Snap a concrete mix: carbon footprint, NY compliance, and a greener mix in 10 seconds.</p>
      <button className="px-4 py-2 bg-black text-white rounded" onClick={run}>Load demo mix</button>
      {before && (
        <div>
          <p>GWP: {before.compliance.gwp_kg_per_yd3} kg CO2e/yd3 — limit {before.compliance.limit_kg_per_yd3} — {before.compliance.pass ? "PASS" : "FAIL"}</p>
          <button className="px-4 py-2 bg-green-700 text-white rounded mt-2" onClick={optimize}>Optimize</button>
        </div>
      )}
      {opt && (
        <div>
          <p>After: {opt.after.compliance.gwp_kg_per_yd3} kg/yd3 ({opt.after.compliance.pass ? "PASS" : "FAIL"}), −{opt.reduction_pct}%</p>
          <p>{opt.explanation}</p>
        </div>
      )}
    </main>
  );
}
