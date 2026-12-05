# P3 — Optimizer agent + voice (branch `feat/p3-agent`)

An OpenAI agent that **chooses** which swaps to try by calling deterministic tools, then explains the tradeoffs. Be honest: the code does the math, the agent decides what to try and explains. Stay inside your owned files (AGENTS.md).

## Tasks
1. **`lib/ai/agent.ts`** — `optimizeWithAgent(mix: Mix): Promise<OptimizeResult>` using the chat.completions API (see AGENTS.md rule 9) with function tools (model `MODEL()`):
   - `calc_gwp({ mix })` → `calc(mix)` from `lib/carbon/calc.ts`
   - `try_swaps({ swaps: SwapId[] })` → `calc(applySwaps(originalMix, swaps))` (enum of the 4 SwapIds)
   - `list_swaps()` → `SWAPS` labels + tradeoffs
   - Loop: send tool outputs back (`function_call_output`) until the model returns a final answer, **max 6 tool rounds**. Final answer via structured output: `{ swaps_applied: SwapId[], explanation: string (≤3 sentences, plain English, for a contractor), tradeoffs: string[] }`.
   - Instructions to the model: goal = lowest GWP that passes the NYS limit, with the fewest practical changes; prefer Type IL first (drop-in), then slag/fly ash, then trimming overdesign; never invent numbers — quote only numbers returned by tools; mention early-strength / cold-weather tradeoffs and that an engineer must sign off.
   - Record every tool call and result as `OptimizeStep`s (`tool_call`: "Trying Type IL + 40% slag…", `tool_result`: "→ 236 kg/yd³ ✅ passes 360"). Recompute `before`, `after`, `reduction_pct`, `tonnes_saved_per_1000_yd3` with `calc`/`summarize` — never trust model numbers.
2. **`app/api/optimize/route.ts`** — demo mode → `optimizeDeterministic(mix)` (but give it nice human-readable steps). Otherwise `optimizeWithAgent`, with a 25 s timeout; on timeout/error fall back to `optimizeDeterministic` (never 500).
3. **`components/AgentSteps.tsx`** (props frozen `{ steps }`): animate steps in one by one (~400 ms each) like a live agent log, icons per kind (🤔 thought, 🔧 tool_call, 📊 tool_result, ✅ final), monospace, auto-scroll.
4. **`components/VoiceButton.tsx`** (props frozen `{ text }`): browser `speechSynthesis` (pick an English voice, rate 1.0), toggle play/stop. Optional stretch ONLY if time remains: an OpenAI TTS call through a new route `app/api/speak/route.ts` returning audio/mpeg, falling back to speechSynthesis on any error.
5. Tests (`lib/ai/agent.test.ts`): mock the OpenAI client; verify the loop stops at 6 rounds, that final numbers come from `calc` not the model, and that errors fall back to deterministic.

## Done when
All AGENTS.md commands pass. Open PR `[P3] optimizer agent + voice`.
