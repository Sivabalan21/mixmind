# P4 — Dashboard UI, memo, pitch (branch `feat/p4-ui`)

Make it look like a finished product. Judges score "a complete, coherent product experience". Stay inside your owned files (AGENTS.md). Import other people's components by their frozen props; they exist as stubs now and get upgraded by their PRs.

## Tasks
1. **`app/page.tsx`** — single-page flow, 3 steps with a top progress bar: **1 Input** (`<MixInput onMix>`) → **2 Carbon check** (POST `/api/calc`, show `<Gauge>` + material breakdown) → **3 Optimize** (button "Make it greener ⚡" → POST `/api/optimize`, show `<AgentSteps>`, then animate the gauge from before to after, `<BeforeAfter>`, explanation text, `<VoiceButton text={explanation}>`, `<Memo>`). Header: "MixMind" + tagline "Low-carbon concrete copilot for New York". Footer: disclaimer from `ASSUMPTIONS_NOTE` + "Built with OpenAI + Codex at Concrete Canoe × OpenAI Student Collective Hackday". Add `?demo=1` URL flag that auto-runs the whole flow with the demo mix (for the backup video).
2. **`components/Gauge.tsx`** — props `{ value: number; limit: number; average: number; label?: string }`. Pure SVG semicircle (no chart library), 0 → limit×1.3. Two marked lines: **Legal limit** (red tick, e.g. 360) and **Regional avg** (amber tick, e.g. 240). Needle animates with CSS transition (1.2 s). Colour: red if > limit, amber if > average, green if ≤ average. Big number + "kg CO₂e / yd³" + PASS/FAIL pill.
3. **`components/BeforeAfter.tsx`** — two horizontal bars (before/after) in pure CSS, % reduction badge, "tonnes saved per 1,000 yd³", and a small table of changed mix quantities (old → new).
4. **`components/SourcesTable.tsx`** — "Sources & assumptions" collapsible, data from `GET /api/sources` (P1 adds it; if it 404s, import `FACTORS` and `NYS_LIMITS` directly as fallback).
5. **`components/Memo.tsx`** — "Buy Clean compliance memo" rendered as a printable card (project, original vs optimized mix, GWP before/after, limit, % reduction, tradeoffs, disclaimer, date) + "Download PDF" button using `window.print()` with a `@media print` stylesheet in `globals.css` that prints only the memo.
6. **Design**: clean, confident, dark-on-light, concrete-grey + green accent, large type, works on a 1280×720 projector and on a phone. No new dependencies.
7. **`docs/PITCH.md`** — 3-minute script: Hook (cement would be the 3rd largest emitter if it were a country; ~8% of global CO2), Problem (NYS legal limit 360 kg/yd³ for 4000 psi since 2025, tightening 2027; each +100 psi overdesign ≈ +2% carbon), Live demo (red → optimize → green + voice → memo), How it works ("the model never makes up a number; code does the math"), Impact + SDGs 9, 11, 12, 13, "Built in 3 hours with Codex". Plus a 4-slide outline and 5 likely judge questions with answers.

## Done when
All AGENTS.md commands pass and the full flow works in demo mode. Open PR `[P4] dashboard UI + memo + pitch`.
