"use client";
import type { OptimizeResult } from "@/lib/types";
import { ASSUMPTIONS_NOTE } from "@/lib/carbon/factors";
export default function Memo({ result }: { result: OptimizeResult }) {
  return (
    <section className="memo" id="mixmind-memo">
      <div className="section-heading">
        <div>
          <div className="eyebrow">Take the next step</div>
          <h2>Carbon screening memo</h2>
        </div>
        <button
          className="button secondary print-button"
          onClick={() => window.print()}
        >
          Print / Save PDF ↗
        </button>
      </div>
      <p className="memo-subtitle">
        Prepared for Buy Clean review · preliminary estimate, not a compliance
        certificate
      </p>
      <dl className="memo-grid">
        <div>
          <dt>Project / mix</dt>
          <dd>{result.before.mix.name || "Untitled concrete mix"}</dd>
        </div>
        <div>
          <dt>Prepared</dt>
          <dd>
            {new Date().toLocaleDateString("en-US", {
              timeZone: "America/New_York",
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </dd>
        </div>
        <div>
          <dt>Specified strength</dt>
          <dd>{result.before.mix.strength_psi.toLocaleString()} psi</dd>
        </div>
        <div>
          <dt>Calculation mode</dt>
          <dd>
            {result.source === "agent"
              ? "AI-assisted scenario selection"
              : "Deterministic scenario comparison"}
          </dd>
        </div>
      </dl>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Estimate · kg CO₂e / yd³</th>
              <th>Original</th>
              <th>Proposed</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Embodied carbon</td>
              <td>{result.before.gwp.total_kg_per_yd3}</td>
              <td>{result.after.gwp.total_kg_per_yd3}</td>
            </tr>
            <tr>
              <td>Selected NYS benchmark</td>
              <td>{result.before.compliance.limit_kg_per_yd3}</td>
              <td>{result.after.compliance.limit_kg_per_yd3}</td>
            </tr>
            <tr>
              <td>Cement type / lb per yd³</td>
              <td>
                {result.before.mix.cement_type} / {result.before.mix.cement_lb}
              </td>
              <td>
                {result.after.mix.cement_type} / {result.after.mix.cement_lb}
              </td>
            </tr>
            <tr>
              <td>Slag / fly ash · lb per yd³</td>
              <td>
                {result.before.mix.slag_lb} / {result.before.mix.flyash_lb}
              </td>
              <td>
                {result.after.mix.slag_lb} / {result.after.mix.flyash_lb}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <strong>{result.reduction_pct}% estimated reduction</strong> ·{" "}
        {result.tonnes_saved_per_1000_yd3} tonnes CO₂e per 1,000 yd³.
      </p>
      <h3>Engineering review required</h3>
      <ul>
        {result.tradeoffs.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
      <p className="fine-print">
        {ASSUMPTIONS_NOTE} Estimates do not establish strength, workability,
        yield, or procurement compliance. Confirm quantities, project
        applicability, and a current product-specific EPD before use.
      </p>
      <p className="print-hint">
        Choose “Save as PDF” in your browser’s print dialog. Only this memo will
        print.
      </p>
    </section>
  );
}
