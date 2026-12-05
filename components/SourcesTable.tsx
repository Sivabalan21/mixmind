"use client";
import { useEffect, useState } from "react";
import {
  FACTORS,
  OTHER_ALLOWANCE_KG_PER_YD3,
  ASSUMPTIONS_NOTE,
} from "@/lib/carbon/factors";
import { NYS_LIMITS } from "@/lib/carbon/limits";

type Sources = {
  factors: Record<string, { label: string; value: number; source: string }>;
  limits: typeof NYS_LIMITS;
  other_allowance: number;
  note: string;
};
const fallback: Sources = {
  factors: FACTORS,
  limits: NYS_LIMITS,
  other_allowance: OTHER_ALLOWANCE_KG_PER_YD3,
  note: ASSUMPTIONS_NOTE,
};
export default function SourcesTable() {
  const [data, setData] = useState<Sources>(fallback);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/sources", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) return;
        const d = await r.json();
        if (
          d.factors &&
          Array.isArray(d.limits) &&
          typeof d.other_allowance === "number" &&
          typeof d.note === "string"
        )
          setData(d);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <details className="sources">
      <summary>
        Sources & assumptions <span>See how the estimate is calculated ↗</span>
      </summary>
      <div className="sources-body">
        <p>
          Every factor below is a demo assumption, not a product-specific
          environmental declaration.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Material assumption</th>
                <th>kg CO₂e / kg</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.factors).map(([key, f]) => (
                <tr key={key}>
                  <td>{f.label}</td>
                  <td>{f.value}</td>
                  <td>{f.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <strong>
            Additional allowance: {data.other_allowance} kg CO₂e / yd³.
          </strong>{" "}
          Fixed assumption covering aggregates, water, admixtures, batching and
          transport.
        </p>
        <div className="table-wrap">
          <table>
            <caption>NYS comparison benchmarks · kg CO₂e / yd³</caption>
            <thead>
              <tr>
                <th>Specified strength</th>
                <th>Legal limit</th>
                <th>Derived regional average</th>
              </tr>
            </thead>
            <tbody>
              {data.limits.map((t) => (
                <tr key={t.label}>
                  <td>{t.label}</td>
                  <td>{t.limit}</td>
                  <td>{(t.limit / 1.5).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <a
            href="https://ogs.ny.gov/system/files/documents/2025/07/nys-buy-clean-concrete-guidelines_updated-july-2025_0.pdf"
            target="_blank"
            rel="noreferrer"
          >
            NYS OGS Buy Clean Concrete guidelines ↗
          </a>{" "}
          · Published July 2025 update. Applicability depends on project scope;
          these are not universal limits for all concrete.
        </p>
        <p className="fine-print">{data.note}</p>
      </div>
    </details>
  );
}
