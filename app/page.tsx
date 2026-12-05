"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CalcResult, Mix, OptimizeResult } from "@/lib/types";
import MixInput from "@/components/MixInput";
import AgentSteps from "@/components/AgentSteps";
import VoiceButton from "@/components/VoiceButton";
import Gauge from "@/components/Gauge";
import BeforeAfter from "@/components/BeforeAfter";
import SourcesTable from "@/components/SourcesTable";
import Memo from "@/components/Memo";
import ScenarioComparison from "@/components/ScenarioComparison";
import { ASSUMPTIONS_NOTE } from "@/lib/carbon/factors";
import { DEMO_OVERDESIGNED, DEMO_TYPICAL } from "@/lib/demo/fixtures";
import { calc, optimizeDeterministic } from "@/lib/carbon/calc";
import { DEFAULT_SCENARIO_CONSTRAINTS } from "@/lib/carbon/scenarios";

async function post<T>(route: string, mix: Mix): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const r = await fetch(route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mix }),
      signal: controller.signal,
    });
    if (!r.ok)
      throw new Error(
        `Request failed (${r.status}). Please retry or use the offline demo.`,
      );
    return await r.json();
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError")
      throw new Error(
        "This request took too long. Retry or use the offline demo.",
      );
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

export default function Home() {
  const [before, setBefore] = useState<CalcResult | null>(null);
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [busy, setBusy] = useState<"calc" | "optimize" | null>(null);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [showAfter, setShowAfter] = useState(false);
  const [scenarioConstraints, setScenarioConstraints] = useState(DEFAULT_SCENARIO_CONSTRAINTS);
  const request = useRef(0);
  const carbonPanel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("demo") !== "1") return;
    const timer = setTimeout(() => {
      setOffline(true);
      setBefore(calc(DEMO_OVERDESIGNED));
      setBusy("optimize");
    }, 0);
    const finish = setTimeout(() => {
      setResult(optimizeDeterministic(DEMO_OVERDESIGNED));
      setBusy(null);
    }, 1400);
    return () => {
      clearTimeout(timer);
      clearTimeout(finish);
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setShowAfter(true), 600);
    return () => clearTimeout(timer);
  }, [result]);

  async function loadMix(mix: Mix, local = false) {
    const id = ++request.current;
    setBusy("calc");
    setError("");
    setResult(null);
    setShowAfter(false);
    setBefore(null);
    setOffline(local);
    try {
      const data = local ? calc(mix) : await post<CalcResult>("/api/calc", mix);
      if (id === request.current) setBefore(data);
    } catch (e) {
      if (id === request.current)
        setError(
          e instanceof Error ? e.message : "Could not calculate this mix.",
        );
    } finally {
      if (id === request.current) setBusy(null);
    }
  }
  async function optimize() {
    if (!before || busy) return;
    const id = ++request.current;
    setBusy("optimize");
    setError("");
    setShowAfter(false);
    try {
      const data = offline
        ? optimizeDeterministic(before.mix)
        : await post<OptimizeResult>("/api/optimize", before.mix);
      if (id === request.current) setResult(data);
    } catch (e) {
      if (id === request.current)
        setError(
          e instanceof Error ? e.message : "Could not compare alternatives.",
        );
    } finally {
      if (id === request.current) setBusy(null);
    }
  }
  const current = showAfter && result ? result.after : before;
  const step = result ? 3 : before ? 2 : 1;

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="MixMind home">
          <span className="brand-icon">
            m<span>↗</span>
          </span>
          MixMind<span className="brand-tag">CONCRETE INTELLIGENCE</span>
        </Link>
        <span className="event-tag">
          <i className="dot green" />
          NYC Sustainability Hackday
        </span>
      </header>
      <main className="workspace">
        <section className="hero">
          <div>
            <div className="eyebrow">
              Low-carbon concrete copilot for New York
            </div>
            <h1>
              A stronger case for
              <br />
              <em>lower-carbon concrete.</em>
            </h1>
            <p>
              Understand your mix. Explore the alternatives.
              <br className="desktop-break" /> Make the next decision with the
              numbers in view.
            </p>
          </div>
          <div className="hero-note">
            <span>01 — 03</span>
            <p>
              From mix sheet
              <br />
              to a clearer carbon story.
            </p>
            <a href="?demo=1">Play the offline demo ↗</a>
          </div>
        </section>
        <nav className="progress" aria-label="Workflow progress">
          {["Input your mix", "Check the carbon", "Explore alternatives"].map(
            (title, i) => (
              <div
                key={title}
                className={step >= i + 1 ? "active" : ""}
                aria-current={step === i + 1 ? "step" : undefined}
              >
                <span>{step > i + 1 ? "✓" : `0${i + 1}`}</span>
                {title}
              </div>
            ),
          )}
        </nav>
        {offline && (
          <div className="demo-banner">
            <strong>Offline demonstration</strong>
            <span>
              Sample mix · deterministic calculations · no API calls for this
              workflow
            </span>
          </div>
        )}
        {error && (
          <div className="error-banner" role="alert">
            <strong>Something needs another look.</strong> {error}
          </div>
        )}
        <div className="dashboard-grid">
          <section className="panel input-panel">
            <div className="section-heading">
              <div>
                <div className="eyebrow">01 / Start here</div>
                <h2>Your mix, unpacked.</h2>
              </div>
              <span className="small-tag">lb / yd³</span>
            </div>
            <p className="muted">
              Load a sample or use the team’s mix input below. Review quantities
              before engineering decisions.
            </p>
            <fieldset disabled={!!busy} className="input-fieldset">
              <div className="integration-input">
                <MixInput onMix={(mix) => void loadMix(mix)} />
              </div>
              <div className="sample-divider">Or explore a sample offline</div>
              <div className="sample-options">
                <button onClick={() => void loadMix(DEMO_OVERDESIGNED, true)}>
                  <span className="sample-icon">↗</span>
                  <span>
                    <strong>High-cement baseline</strong>
                    <small>4,000 psi · straight Portland</small>
                  </span>
                  <span>→</span>
                </button>
                <button onClick={() => void loadMix(DEMO_TYPICAL, true)}>
                  <span className="sample-icon">◒</span>
                  <span>
                    <strong>Fly ash blend</strong>
                    <small>4,000 psi · 20% fly ash</small>
                  </span>
                  <span>→</span>
                </button>
              </div>
            </fieldset>
            {before && (
              <div className="mix-summary">
                <div className="eyebrow">Selected mix</div>
                <h3>{before.mix.name || "Your concrete mix"}</h3>
                <div className="mix-stats">
                  <div>
                    <strong>{before.mix.strength_psi.toLocaleString()}</strong>
                    <span>specified psi</span>
                  </div>
                  <div>
                    <strong>{before.mix.cement_lb}</strong>
                    <span>cement lb / yd³</span>
                  </div>
                  <div>
                    <strong>{before.mix.cement_type}</strong>
                    <span>cement type</span>
                  </div>
                </div>
              </div>
            )}
            <div className="input-note">
              <span>◎</span>
              <p>
                AI helps read and explain.
                <br />
                <strong>Deterministic code does the carbon math.</strong>
              </p>
            </div>
          </section>
          <section ref={carbonPanel} className="panel carbon-panel" aria-busy={!!busy}>
            <div className="section-heading">
              <div>
                <div className="eyebrow">02 / Carbon check</div>
                <h2>
                  {showAfter ? "A lighter footprint." : "See where you stand."}
                </h2>
              </div>
              {current && (
                <span className="small-tag">
                  {showAfter ? "PROPOSED" : "BASELINE"}
                </span>
              )}
            </div>
            {current ? (
              <Gauge
                value={current.gwp.total_kg_per_yd3}
                limit={current.compliance.limit_kg_per_yd3}
                average={current.compliance.regional_avg_kg_per_yd3}
              />
            ) : (
              <div className="empty-gauge">
                <div className="empty-arc" />
                <span className="empty-number">— —</span>
                <p>Your carbon story starts with a mix.</p>
                <small>Choose a sample on the left to get started.</small>
              </div>
            )}
            <div className="action-row">
              <span role="status" aria-live="polite">
                {busy === "calc"
                  ? "Calculating your footprint…"
                  : busy === "optimize"
                    ? "Comparing lower-carbon scenarios…"
                    : result
                      ? "Scenario ready for engineering review"
                      : before
                        ? "Ready to explore a lower-carbon scenario"
                        : "No mix selected yet"}
              </span>
              <button
                className="button primary"
                disabled={!before || !!busy}
                onClick={() => void optimize()}
              >
                {busy ? (
                  <>
                    <span className="spinner" />
                    Working…
                  </>
                ) : result ? (
                  "Compare again ↗"
                ) : (
                  "Make it greener ⚡"
                )}
              </button>
            </div>
          </section>
        </div>
        {before && (
          <ScenarioComparison
            before={before}
            busy={!!busy}
            constraints={scenarioConstraints}
            onChange={(next) => {
              setScenarioConstraints(next);
              setResult(null);
              setShowAfter(false);
            }}
            onReview={(scenario) => {
              setError("");
              setShowAfter(false);
              setResult(scenario);
              carbonPanel.current?.scrollIntoView({ block: "start" });
            }}
          />
        )}
        {before && (
          <section className="panel breakdown">
            <div className="section-heading">
              <div>
                <div className="eyebrow">Follow the numbers</div>
                <h2>What contributes to the footprint?</h2>
              </div>
              <span className="small-tag">
                {showAfter ? "PROPOSED MIX" : "ORIGINAL MIX"}
              </span>
            </div>
            <div className="material-grid">
              {current!.gwp.lines.map((line) => (
                <div key={line.material}>
                  <span>{line.material}</span>
                  <strong>{line.kg_co2e.toFixed(1)}</strong>
                  <small>kg CO₂e / yd³</small>
                </div>
              ))}
              <div>
                <span>
                  Other allowance <sup>*</sup>
                </span>
                <strong>{current!.gwp.assumption_kg_per_yd3}</strong>
                <small>kg CO₂e / yd³ · assumed</small>
              </div>
            </div>
            <p className="fine-print">
              * Fixed allowance for aggregates, water, admixtures, batching and
              transport. All factors are assumptions; inspect the sources below.
            </p>
          </section>
        )}
        {result && (
          <section className="results" aria-label="Optimization results">
            <div className="panel">
              <BeforeAfter result={result} />
            </div>
            <div className="result-grid">
              <section className="panel recommendation">
                <div className="eyebrow">03 / Understand the proposal</div>
                <h2>Carbon is one part of the decision.</h2>
                <p className="recommendation-intro">
                  {result.source === "agent"
                    ? "AI-assisted scenario selection, checked by the calculator."
                    : "Rule-based scenario comparison. No AI inference was used to select this result."}
                </p>
                <p>
                  The proposed mix estimates {result.after.gwp.total_kg_per_yd3}{" "}
                  kg CO₂e / yd³,{" "}
                  {result.after.compliance.pass ? "below" : "above"} the
                  selected {result.after.compliance.limit_kg_per_yd3} benchmark.
                  Performance has not been validated.
                </p>
                <div className="voice-control">
                  <VoiceButton
                    text={`The proposed mix estimates ${result.after.gwp.total_kg_per_yd3} kilograms of carbon dioxide equivalent per cubic yard. ${result.tradeoffs.join(" ")} This is decision support, not certification.`}
                  />
                </div>
                <h3>Before you use this mix</h3>
                <ul className="tradeoffs">
                  {result.tradeoffs.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
                {result.swaps_applied.includes("trim_overdesign") && (
                  <div className="review-warning">
                    This scenario removes cement. The current engine does not
                    verify strength history; engineer approval and trial batches
                    are required.
                  </div>
                )}
              </section>
              <section className="panel activity">
                <div className="eyebrow">Transparent by design</div>
                <h2>Scenario activity</h2>
                <span className="small-tag">
                  {result.source === "agent"
                    ? "AGENT TOOL RESULTS"
                    : "DETERMINISTIC RESULTS"}
                </span>
                <div className="activity-log">
                  <AgentSteps steps={result.steps} />
                </div>
                <p className="fine-print">
                  Completed calculation results. Animation, where present, is a
                  playback of the returned steps.
                </p>
              </section>
            </div>
            <Memo result={result} />
          </section>
        )}
        <SourcesTable />
        <footer className="site-footer">
          <div className="footer-brand">
            MixMind <span>Better questions. Lower carbon.</span>
          </div>
          <p>{ASSUMPTIONS_NOTE}</p>
          <p>
            Built with OpenAI + Codex at Concrete Canoe × OpenAI Student
            Collective Hackday
          </p>
        </footer>
      </main>
    </>
  );
}
