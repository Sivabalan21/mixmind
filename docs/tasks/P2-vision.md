# P2 — Vision extraction + mix input (branch `feat/p2-vision`)

Turn a photo of a mix-design sheet (or pasted text) into a validated `Mix` JSON. Stay inside your owned files (AGENTS.md).

## Tasks
1. **`lib/ai/extract.ts`** — `extractFromImage(base64: string, mime: string): Promise<ExtractResult>` and `extractFromText(text: string): Promise<ExtractResult>`.
   - Use the OpenAI chat.completions API (see AGENTS.md rule 9) (`openai().responses.create`) with model `MODEL()` and **Structured Outputs** (`text.format` = `{ type: "json_schema", strict: true, schema }`) matching `Mix` plus `confidence` and `warnings`.
   - System prompt: you are a concrete mix-design reader; return quantities per cubic yard in **pounds**; if the sheet is per m³ or kg, convert to lb/yd³ (1 kg/m³ = 1.6856 lb/yd³) and add a warning saying so; missing materials = 0; never guess strength — if absent use 4000 and warn; map "Type I/II", "Type IL", "portland-limestone" correctly; put anything else (microspheres, latex, fibers, admixtures) into `admixtures`.
   - After parsing, sanity-check: total cementitious 300–1200 lb, water/cm ratio 0.25–0.7; outside → push a warning, set confidence "low".
2. **`app/api/extract/route.ts`** — accept multipart `file` (image/png, image/jpeg, image/webp; also `application/pdf` → return 415 with a helpful message) or JSON `{ text }`. In demo mode return `DEMO_EXTRACT`. On any OpenAI error, return `DEMO_EXTRACT` with a warning `"Fell back to demo mix: <error>"` (never 500 during judging).
3. **`components/MixInput.tsx`** (props frozen: `{ onMix }`): three tabs — **Camera/Upload** (`<input type="file" accept="image/*" capture="environment">`, preview thumbnail), **Paste text**, **Demo mixes** (buttons that load fixtures from `lib/demo/fixtures.ts`). After extraction show **`components/MixTable.tsx`**: an editable table of every Mix field with warnings + confidence badge, and a big **"Confirm mix →"** button that calls `onMix(mix)`. Loading state: "Reading your mix sheet…" with a spinner.
4. Tests (`lib/ai/extract.test.ts`): the sanity-check function and the kg/m³ → lb/yd³ conversion helper (export them as pure functions). No network in tests.

## Done when
All AGENTS.md commands pass; in demo mode the Upload tab still returns the demo mix. Open PR `[P2] vision extraction + mix input`.
