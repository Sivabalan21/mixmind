# AGENTS.md — MixMind (Concrete Canoe × OpenAI Sustainability Hackday)

Codex: read this whole file, then read YOUR task file in `docs/tasks/`. Work autonomously. Do not ask questions; make the most reasonable choice, note it in the PR description, and keep going.

## The product (one sentence)
Snap or type a concrete mix design → MixMind computes its embodied carbon, checks it against New York State's legal Buy Clean limit, and an OpenAI agent proposes a lower-carbon mix (Type IL, fly ash, slag, trimming overdesign). A gauge swings red → green and the explanation is read aloud.

Core loop that must ALWAYS work: **photo/text → Mix JSON → GWP → compliance gauge → optimize → green gauge.**

## Hard deadline
Code freeze 3:30 PM EST. Ship small, working PRs early. A working ugly feature beats an unfinished pretty one.

## Stack
Next.js 15 (App Router, TypeScript, Tailwind v4), `openai` npm SDK, `vitest`. No other new dependencies unless your task file allows it. No `next/font/google` or any network fetch at build time.

## Commands (must all pass before you open a PR)
```
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

## Non-negotiable rules
1. **Units.** Mix quantities are lb/yd³. Carbon is kg CO2e/yd³. Never use m³. Never convert except via `LB_TO_KG` in `lib/carbon/factors.ts`.
2. **The LLM never computes numbers.** All carbon math lives in `lib/carbon/calc.ts` (deterministic, unit-tested). The model only extracts mixes, chooses which swaps to try (by calling tools), and explains.
3. **Model ID comes from `process.env.OPENAI_MODEL`** via `lib/ai/client.ts`. Never hardcode a model name.
4. **Demo mode must always work.** If `isDemoMode()` (no API key or `DEMO_MODE=1`), every API route returns fixtures/deterministic results. The sandbox has no API key, so test in demo mode.
5. **Contracts are frozen.** `lib/types.ts` and the API shapes below are shared by all four branches. Do not change them. If you truly need a new field, add it as optional.
6. **Only edit files you own** (see the ownership table). If you need something from another owner's file, code against the existing stub/contract.
7. Every emission factor shown in the UI is labelled as an assumption with its source (see `lib/carbon/factors.ts`).
8. Gauge always shows TWO reference lines: legal limit (e.g. 360) and regional average (limit ÷ 1.5, e.g. 240).
9. Use openai().chat.completions.create only — NOT the Responses API or Agents SDK. The app runs on Gemini via its OpenAI-compatible endpoint. Wherever a task file says 'Responses API', use chat.completions instead: structured output via response_format { type: 'json_schema', json_schema: { name, strict: true, schema } }; tools via tools: [{ type: 'function', function: {...} }] with tool_calls and role: 'tool' messages; images via { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,...' } }.

## API contracts (frozen)
| Route | Request | Response |
|---|---|---|
| `POST /api/extract` | multipart `file` (image) **or** JSON `{ text }` | `ExtractResult` |
| `POST /api/calc` | JSON `{ mix: Mix }` | `CalcResult` |
| `POST /api/optimize` | JSON `{ mix: Mix }` | `OptimizeResult` |

## Component contracts (frozen props)
- `components/MixInput.tsx` → `{ onMix: (mix: Mix) => void }` (P2)
- `components/AgentSteps.tsx` → `{ steps: OptimizeStep[] }` (P3)
- `components/VoiceButton.tsx` → `{ text: string }` (P3)

## File ownership
| Person / branch | Owns |
|---|---|
| **P1** `feat/p1-engine` | `lib/types.ts`, `lib/carbon/**`, `lib/demo/**`, `lib/impact.ts`, `app/api/calc/**`, `app/api/sources/**`, `README.md` |
| **P2** `feat/p2-vision` | `lib/ai/extract.ts`, `lib/ai/client.ts`, `app/api/extract/**`, `components/MixInput.tsx`, `components/MixTable.tsx` |
| **P3** `feat/p3-agent` | `lib/ai/agent.ts`, `app/api/optimize/**`, `components/AgentSteps.tsx`, `components/VoiceButton.tsx` |
| **P4** `feat/p4-ui` | `app/page.tsx`, `app/globals.css`, `app/layout.tsx`, `components/Gauge.tsx`, `components/BeforeAfter.tsx`, `components/SourcesTable.tsx`, `components/Memo.tsx`, `docs/PITCH.md` |

## Key facts (use exactly these)
- NYS Buy Clean Concrete limits, kg CO2e/yd³ (mandatory since Jan 1 2025, set at 150% of regional average; expected to tighten from 2027): 0–2500 psi 275 · 2501–3000 302 · 3001–4000 **360** · 4001–5000 434 · 5001–6000 458 · 6001–8000 541.
- Cement ≈ 8% of global CO2 (NYC Executive Order 23 says so).
- Each +100 psi of overdesign ≈ +2% embodied carbon (Snell et al., Concrete International 2024).
- Disclaimer (show in UI + memo): decision support only; engineer signs off; SCM mixes need trial batches.

## PR rules
Branch name = your branch above. PR title `[P#] short description`. PR body: what works, how to demo it, what you faked.
