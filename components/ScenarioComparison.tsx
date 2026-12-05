"use client";

import { binderLb, SWAPS } from "@/lib/carbon/calc";
import {
  compareScenarios, scenarioName, scenarioResult,
  type MixScenario, type ScenarioConstraints,
} from "@/lib/carbon/scenarios";
import type { CalcResult, OptimizeResult } from "@/lib/types";

const controls = [
  { field: "typeIlAvailable", label: "Type IL available" },
  { field: "slagAvailable", label: "Slag available" },
  { field: "flyAshAvailable", label: "Fly ash available" },
  { field: "keepBinderFixed", label: "Keep total binder fixed" },
] as const;

const mass = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function Reason({ scenario }: { scenario: MixScenario }) {
  const change = Math.abs(scenario.binderChangeLb) < 1e-6 ? 0 : scenario.binderChangeLb;

  return (
    <details className="scenario-tradeoffs">
      <summary>Mix changes and tradeoffs</summary>
      <p>
        {change ? `Binder change: ${change > 0 ? "+" : ""}${mass.format(change)} lb/yd³.` : "Total binder stays fixed."}
      </p>
      <p>
        {mass.format(scenario.after.mix.cement_lb)} lb cement · {mass.format(scenario.after.mix.slag_lb)} lb slag ·{" "}
        {mass.format(scenario.after.mix.flyash_lb)} lb fly ash per yd³
      </p>
      <ul>
        {scenario.swaps.map((swap) => <li key={swap}>{SWAPS[swap].tradeoff}</li>)}
      </ul>
    </details>
  );
}

function Benchmark({ scenario }: { scenario: MixScenario }) {
  const { pass, margin_kg } = scenario.after.compliance;
  return (
    <span className={pass ? "scenario-pass" : "scenario-above"}>
      {margin_kg === 0 ? "At benchmark" : pass ? "Below benchmark" : "Above benchmark"}
    </span>
  );
}

export default function ScenarioComparison({ before, busy, constraints, onChange, onReview }: {
  before: CalcResult;
  busy: boolean;
  constraints: ScenarioConstraints;
  onChange: (constraints: ScenarioConstraints) => void;
  onReview: (scenario: OptimizeResult) => void;
}) {
  const { eligible, excluded } = compareScenarios(before, constraints);
  const [best, ...alternatives] = eligible;

  function review(scenario: MixScenario) {
    onReview(scenarioResult(before, scenario));
  }

  return (
    <section className="panel scenario-comparison" aria-labelledby="scenario-heading">
      <div className="section-heading">
        <div>
          <div className="eyebrow">Project constraints</div>
          <h2 id="scenario-heading">Which mix fits your project?</h2>
        </div>
      </div>
      <p className="muted">
        Compare alternatives at the same specified strength. The calculator ranks options by estimated carbon.
      </p>
      <fieldset className="scenario-controls" disabled={busy}>
        <legend>What can change?</legend>
        {controls.map(({ field, label }) => (
          <label key={field}>
            <input
              type="checkbox"
              checked={constraints[field]}
              onChange={(event) => onChange({ ...constraints, [field]: event.target.checked })}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <p className="fine-print">
        Availability applies to additions and substitutions in this comparison. Keeping binder fixed excludes cement trimming.
      </p>
      <p className="scenario-baseline">
        Original mix <strong>{before.gwp.total_kg_per_yd3} kg CO₂e/yd³</strong>
        <span>· {mass.format(binderLb(before.mix))} lb binder/yd³</span>
        <span>· NYS benchmark {before.compliance.limit_kg_per_yd3} kg CO₂e/yd³</span>
      </p>
      <p className="scenario-status" role="status">
        {eligible.length} lower-carbon {eligible.length === 1 ? "option fits" : "options fit"} your constraints.
      </p>
      {best ? (
        <>
          <article className="scenario-best" aria-labelledby="scenario-best-name">
            <div>
              <div className="eyebrow">
                {best.after.compliance.pass ? "Lowest estimate within benchmark" : "Lowest eligible estimate"}
              </div>
              <h3 id="scenario-best-name">{scenarioName(best)}</h3>
              <Benchmark scenario={best} />
              <span className="scenario-savings"> · {best.reductionPct}% lower carbon</span>
            </div>
            <div className="scenario-estimate">
              <strong>{best.after.gwp.total_kg_per_yd3}</strong>
              <span>kg CO₂e/yd³</span>
            </div>
            <button type="button" className="button primary" onClick={() => review(best)} disabled={busy}>
              Review on gauge
            </button>
            <Reason scenario={best} />
          </article>
          {alternatives.length > 0 && (
            <ul className="scenario-alternatives" aria-label="Other eligible options">
              {alternatives.map((scenario) => (
                <li key={scenarioName(scenario)}>
                  <div>
                    <strong>{scenarioName(scenario)}</strong>
                    <Reason scenario={scenario} />
                  </div>
                  <div className="scenario-alternative-metric">
                    <strong>{scenario.after.gwp.total_kg_per_yd3} kg CO₂e/yd³</strong>
                    <span>
                      <Benchmark scenario={scenario} /> · {scenario.reductionPct}% lower
                    </span>
                  </div>
                  <button type="button" className="button secondary" onClick={() => review(scenario)} disabled={busy}
                    aria-label={`Review ${scenarioName(scenario)} on gauge`}>
                    Review
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="review-warning">No lower-carbon alternative fits these settings. The original mix is still shown on the gauge.</p>
      )}
      {excluded.length > 0 && (
        <details className="scenario-excluded">
          <summary>{excluded.length} excluded {excluded.length === 1 ? "option" : "options"}</summary>
          <ul>
            {excluded.map((scenario) => (
              <li key={scenarioName(scenario)}>
                <strong>{scenarioName(scenario)}</strong>
                <span>{scenario.exclusions.join(" · ")}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="fine-print">Estimates support screening. An engineer must confirm performance and review trial batches.</p>
    </section>
  );
}
