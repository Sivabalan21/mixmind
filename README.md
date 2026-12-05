# MixMind

MixMind turns a photo or text of a concrete mix design into an embodied-carbon estimate in kg CO₂e/yd³, compares it with New York State Buy Clean limits and the regional average, and proposes lower-carbon mixes using Type IL cement, fly ash, slag, or reduced overdesign. The dashboard shows the before-and-after result and can read the explanation aloud.

## Run locally

```sh
cp .env.example .env.local
npm i
npm run dev
```

Open http://localhost:3000. In Windows PowerShell, use `Copy-Item .env.example .env.local` for the first step. If `.env.local` already exists, keep it and edit the settings there.

### Demo mode

Set `DEMO_MODE=1` in `.env.local` and restart the server. No API key or model is needed. The scaffold's **Load demo mix** button loads the overdesigned 4,000 psi fixture, which starts above the 360 kg CO₂e/yd³ limit. **Optimize** runs deterministic swaps and shows the lower result. `GET /api/sources` returns the factors and limits used by the calculator.

### Live provider

Once the live extraction and optimizer routes are integrated, set `DEMO_MODE=0`, put your provider key in `OPENAI_API_KEY`, and set `OPENAI_MODEL` to the model ID supported by that provider. For Gemini, set `OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/`. For OpenAI, leave `OPENAI_BASE_URL` empty.

## Architecture

Photo or text → vision or text extraction → mix JSON in lb/yd³ → deterministic GWP and compliance calculation → agent tools that apply and evaluate candidate swaps → before-and-after gauge and explanation. The shared carbon engine computes every GWP and compliance result. Demo mode uses a fixture and the same engine.

The citywide estimate assumes 1,000,000 yd³ per year for NYC sidewalks and capital projects and uses 4.6 tonnes of annual CO₂ per typical passenger vehicle for comparison.

Decision support only. A licensed engineer must sign off, and mixes with supplementary cementitious materials need trial batches. Emission factors and the fixed allowance are demo assumptions.

## Sources

- [NYS OGS Buy Clean Concrete Guidelines, July 2025](https://ogs.ny.gov/system/files/documents/2025/07/nys-buy-clean-concrete-guidelines_updated-july-2025_0.pdf)
- [NYC Executive Order 23 on Clean Construction](https://www.nyc.gov/assets/home/downloads/pdf/executive-orders/2022/eo-23.pdf)
- [PCA industry-average cement environmental product declarations](https://www.cement.org/a-sustainable-future/reaching-our-goal/quantifying-environmental-impact/)
- [NRMCA industry-wide EPDs and regional benchmarking reports](https://www.nrmca.org/association-resources/sustainability/environmental-product-declarations/)
- [Snell, Obla, and Carino, “Excessive Overdesign of Concrete Mixtures for Strength—Causes and Solutions,” Concrete International, 2024](https://www.concrete.org/publications/internationalconcreteabstractsportal.aspx?i=51743317&m=details)
- [US EPA vehicle emissions estimate](https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle)
