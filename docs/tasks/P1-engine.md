# P1 — Carbon engine, impact numbers, integration (branch `feat/p1-engine`)

The carbon engine already works (`lib/carbon/*`, 5 passing tests). Harden it and add the numbers the pitch needs. Stay inside your owned files (AGENTS.md).

## Tasks
1. **More tests** in `lib/carbon/calc.test.ts`: every NYS tier boundary (2500/2501, 3000/3001, 4000/4001, 5000/5001, 6000/6001, >8000 falls back to top tier), zero-cementitious mix, each swap alone, swaps never produce negative masses, `applySwaps` doesn't mutate the input.
2. **`lib/impact.ts`** — `citywideImpact(kgSavedPerYd3: number)` returns `{ yd3_assumed, tonnes_saved, cars_equivalent }`. Assumptions (export them, label as ASSUMPTION): NYC sidewalk + capital-project concrete = 1,000,000 yd³/yr; one passenger car ≈ 4.6 t CO2/yr (US EPA). Add tests.
3. **`app/api/sources/route.ts`** — `GET` returns `{ factors: FACTORS, limits: NYS_LIMITS, other_allowance: OTHER_ALLOWANCE_KG_PER_YD3, note: ASSUMPTIONS_NOTE }` for the UI's "Sources & assumptions" table.
4. **Demo fixtures** in `lib/demo/fixtures.ts`: add `DEMO_CANOE` — a lightweight canoe-style mix (use `strength_psi: 2500`, cement 700 lb Type I/II, silica fume 60 lb, fly ash 100 lb, water 330, coarse 0, fine 1100, admixtures ["microspheres", "superplasticizer", "latex"], notes "Lightweight canoe concrete — strength-class table may not apply"). Export a `DEMO_MIXES` array of all three.
5. **README.md**: replace with: one-paragraph pitch, how to run (`cp .env.example .env.local`, `npm i`, `npm run dev`), demo mode, the architecture (photo → vision → JSON → deterministic calc → agent tools → gauge), and a sources list (NYS OGS Buy Clean guidelines; NYC EO 23; PCA EPD; NRMCA; Snell 2024).

## Done when
All AGENTS.md commands pass. Open PR `[P1] engine hardening + impact + sources`.
