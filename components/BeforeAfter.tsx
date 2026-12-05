import type { OptimizeResult } from "@/lib/types";

export default function BeforeAfter({ result }: { result: OptimizeResult }) {
  const { before, after } = result;
  const max = Math.max(
    before.gwp.total_kg_per_yd3,
    after.gwp.total_kg_per_yd3,
    1,
  );
  const fields = [
    "cement_lb",
    "slag_lb",
    "flyash_lb",
    "silica_fume_lb",
    "water_lb",
    "coarse_agg_lb",
    "fine_agg_lb",
  ] as const;
  const labels = {
    cement_lb: "Cement",
    slag_lb: "Slag",
    flyash_lb: "Fly ash",
    silica_fume_lb: "Silica fume",
    water_lb: "Water",
    coarse_agg_lb: "Coarse aggregate",
    fine_agg_lb: "Fine aggregate",
  };
  return (
    <section className="comparison">
      <div className="section-heading">
        <div>
          <div className="eyebrow">The difference</div>
          <h2>Less carbon. Clear trade-offs.</h2>
        </div>
        <span className="saving-badge">
          {result.reduction_pct.toFixed(1)}% lower
        </span>
      </div>
      {[
        {
          label: "Original mix",
          value: before.gwp.total_kg_per_yd3,
          style: "original",
        },
        {
          label: "Proposed mix",
          value: after.gwp.total_kg_per_yd3,
          style: "proposed",
        },
      ].map((row) => (
        <div className="bar-row" key={row.label}>
          <div>
            <span>{row.label}</span>
            <strong>
              {row.value.toFixed(1)} <small>kg CO₂e / yd³</small>
            </strong>
          </div>
          <div className="bar-track">
            <div
              className={`bar-fill ${row.style}`}
              style={{ width: `${(row.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
      <div className="impact-strip">
        <strong>{result.tonnes_saved_per_1000_yd3.toFixed(1)} tonnes</strong>
        <span>estimated CO₂e avoided per 1,000 yd³ using this scenario</span>
      </div>
      <div className="table-wrap">
        <table>
          <caption>What changes in the mix</caption>
          <thead>
            <tr>
              <th>Material</th>
              <th>Original</th>
              <th>Proposed</th>
            </tr>
          </thead>
          <tbody>
            {before.mix.cement_type !== after.mix.cement_type && (
              <tr>
                <td>Cement type</td>
                <td>{before.mix.cement_type}</td>
                <td>{after.mix.cement_type}</td>
              </tr>
            )}
            {fields
              .filter((key) => before.mix[key] !== after.mix[key])
              .map((key) => (
                <tr key={key}>
                  <td>{labels[key]}</td>
                  <td>{before.mix[key]} lb/yd³</td>
                  <td>{after.mix[key]} lb/yd³</td>
                </tr>
              ))}
            {fields.every((key) => before.mix[key] === after.mix[key]) &&
              before.mix.cement_type === after.mix.cement_type && (
                <tr>
                  <td colSpan={3}>No material changes recommended.</td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
