# MixMind — P4 demo, validation, and pitch

## Validate P4 before merging

Branch: `feat/p4-ui`. P4 changes only its assigned dashboard, component, style, metadata, and pitch files. No PR or merge is required to validate it.

```sh
git switch feat/p4-ui
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

Open http://localhost:3000 for the normal workflow. Open http://localhost:3000/?demo=1 for the automatic offline presentation. The latter uses existing engine functions and fixtures locally: no OpenAI key, extraction, or optimizer endpoint is needed. The sources panel attempts `/api/sources`, then uses bundled assumptions when P1's route is unavailable. P1’s sources endpoint is now integrated; bundled fallback remains available if it fails.

For development use `npm run dev` instead of build/start. Do not run build and dev simultaneously against the same `.next` output.

### Acceptance checklist

1. Initial state: three workflow steps, two sample buttons, empty gauge, disabled Optimize action. No result or memo appears until a calculation exists.
2. Click **High-cement baseline**. Verify 367.9 kg CO2e/yd³, regional average 240, and legal benchmark 360. The result is above benchmark.
3. Click **Make it greener**. With the current engine, verify 215.8 kg CO2e/yd³, 41.3% lower, and 152.1 tonnes per 1,000 yd³. The gauge changes to green, comparison rows show changed materials, and a cement-removal warning appears. These are engine outputs, not independent performance validation; expectations may change after P1 fixes its optimizer.
4. Click **Fly ash blend**. Previous scenario and memo clear. Baseline is 242.5 kg CO2e/yd³: below 360 but above the 240 average, shown in amber. Optimize again and verify the new result refers to the new mix.
5. In the integrated P2 component, choose **Demo mixes**, select a mix, edit quantities, and click **Confirm mix →**. This exercises `/api/calc` and `/api/optimize`. Also test **Paste text** or **Camera/Upload** with the configured provider, checking extraction warnings and reviewing values before confirmation.
6. Open `/?demo=1`. The baseline appears first, then the proposal and animated gauge. The offline banner and deterministic activity label must remain visible.
7. Expand **Sources & assumptions**. Check the fixed 25 kg allowance and all emission-factor sources. The panel must work without P1's sources endpoint.
8. Click **Read explanation**, then **Stop explanation**. Check browser speech and the graceful unsupported-browser message. Playback controls belong to P3.
9. Click **Print / Save PDF**. Preview should show only the memo, including figures, mix changes, date, and disclaimer. Cancel or save through the browser. No file uploads occur.
10. Inspect at 1280×720 and a 390px phone viewport. Dashboard stacks on narrow screens; tables may scroll inside their containers. Check keyboard focus and tab navigation.
11. Exercise an API failure with browser devtools request blocking for `/api/calc` or `/api/optimize`. An error must appear, controls recover, and the offline sample workflow still works. Requests time out after 30 seconds.

### Integration boundaries / known upstream limitations

- P2 and P3 components are used through their frozen props. P4 does not implement extraction, agent orchestration, or voice controls.
- The integrated engine automatically removes cement without strength history and can increase binder mass in certain substitution edge cases. These require P1 changes; the dashboard flags review requirements rather than claiming validated performance.
- Estimates use generic factors and a fixed allowance. UI deliberately says “carbon screening” and “below benchmark,” not certified legal compliance.
- The gauge retains the required legal-limit and regional-average reference marks. The displayed average is derived from the limit, not fresh regional data.
- Unsupported strength and input validation remain P1/P2 responsibilities.
- Local offline workflow is explicitly labeled; completed tool results are not portrayed as a live AI reasoning stream.

## Three-minute presentation

### 0:00–0:20 — Problem

“Concrete choices have a carbon cost that is hard to see on a mix sheet. MixMind makes that trade-off visible before the next engineering conversation.”

### 0:20–0:45 — Why this matters here

“New York has Buy Clean requirements for covered state procurement projects. For the 3,001–4,000 psi category, the published benchmark is 360 kilograms CO2 equivalent per cubic yard. Comparing a mix against that number is useful—but a screening estimate isn't a certified EPD.”

Source: [NYS OGS guidelines, July 2025 update](https://ogs.ny.gov/system/files/documents/2025/07/nys-buy-clean-concrete-guidelines_updated-july-2025_0.pdf). Future tightening is anticipated subject to the guideline conditions; do not claim unverified future limits.

### 0:45–2:00 — Live demonstration

1. Load the high-cement sample. Say: “This is a clearly labeled demonstration mix.”
2. Point to 367.9 and the two reference lines: “Above the selected benchmark, and well above the derived regional average.”
3. Select Make it greener. “We compare predefined material scenarios with deterministic carbon calculations.” If P3's real agent is integrated and actually used, explain its tool-based selection instead.
4. Point to the before/after bars and changed quantities. “This is an estimated reduction, not a strength guarantee.”
5. Highlight curing trade-offs and the cement-removal warning. “The next step is engineering review and trial batches.”
6. Expand sources and show the memo. “Every estimate has visible assumptions and a reviewable takeaway.”

### 2:00–2:30 — How it works

“Mix input feeds a typed contract. Code calculates carbon. Scenario tools compare alternatives. AI can help extract a sheet and explain results as the team's integrations land. Our offline demo uses the same deterministic engine and works without an API key.”

Do not claim photo extraction, agent selection, or live voice APIs are implemented until demonstrated on the integrated branch. Do not describe animated activity playback as live tool execution.

### 2:30–3:00 — Impact and next step

“For a specified project volume, we can scale the estimated difference and show the assumptions. Next we'd validate against product-specific EPDs and engineering constraints. MixMind supports more informed material decisions, aligned with SDGs 9, 11, 12, and 13.”

Only state actual build time. Avoid unsupported citywide savings, guaranteed compliance, or claims that concrete performance has been proven.

## Four slides

1. **The decision:** mix sheets hide the carbon trade-off; name a specific user reviewing a mix.
2. **The demonstration:** original → scenario → estimated carbon difference. Use an actual app screenshot.
3. **The trust boundary:** AI extraction/explanation, deterministic calculations, published benchmarks, visible assumptions, engineer review.
4. **The next experiment:** verify a real mix with the club, obtain a current EPD, and test candidate performance.

## Five judge questions

**Does this certify compliance?** No. It screens estimates against a selected benchmark. Applicable procurement requirements need appropriate EPDs and supporting documentation.

**Will the proposed concrete retain its strength?** We have not established that. Trial batches and engineering review are essential; cement removal needs strength-history evidence.

**Where is the AI?** In the integrated version it reads documents and selects/explains scenarios through tools. The offline demo is explicitly deterministic. Say what the running branch actually supports.

**How do you know the numbers are right?** Code performs the arithmetic; the UI exposes factors, units, and allowances. Tests cover the engine's sample cases. Generic inputs still have uncertainty and need verification.

**What makes this useful beyond a calculator?** It connects mix input, transparent comparisons, engineering trade-offs, and a printable review summary in one short workflow. A club member's direct feedback would be stronger evidence than claiming adoption.
