"use client";

import { useState } from "react";
import type { ExtractResult, Mix } from "@/lib/types";

const quantities = [
  ["strength_psi", "Specified strength (psi)"],
  ["cement_lb", "Cement"],
  ["slag_lb", "Slag"],
  ["flyash_lb", "Fly ash"],
  ["silica_fume_lb", "Silica fume"],
  ["water_lb", "Water"],
  ["coarse_agg_lb", "Coarse aggregate"],
  ["fine_agg_lb", "Fine aggregate"],
] as const;
const cementTypes = ["I", "II", "I/II", "IL"] as const;
const fieldStyle = "w-full rounded border border-gray-400 px-2 py-1";

export default function MixTable({ result, onConfirm }: {
  result: ExtractResult;
  onConfirm: (mix: Mix) => void;
}) {
  const [mix, setMix] = useState(result.mix);
  const [admixtures, setAdmixtures] = useState(result.mix.admixtures.join("\n"));
  const valid = quantities.every(([field]) =>
    Number.isFinite(mix[field]) && (field === "strength_psi" ? mix[field] > 0 : mix[field] >= 0)
  );

  function edit<K extends keyof Mix>(field: K, value: Mix[K]) {
    setMix((previous) => ({ ...previous, [field]: value }));
  }

  return (
    <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      if (valid) onConfirm({
        ...mix,
        name: mix.name?.trim() || undefined,
        notes: mix.notes?.trim() || undefined,
        admixtures: admixtures.split("\n").map((entry) => entry.trim()).filter(Boolean),
      });
    }}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">Review mix</h2>
        <span className="rounded-full border border-current px-2 py-0.5 text-xs">
          {result.source === "demo" ? "Demo mix · " : ""}{result.confidence} confidence
        </span>
      </div>
      {result.warnings.length > 0 && (
        <ul className="list-disc space-y-1 pl-5" role="status">
          {result.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
        </ul>
      )}
      <table className="w-full border-collapse text-sm">
        <caption className="mb-2 text-left">Material quantities in lb/yd³</caption>
        <tbody>
          <tr className="border-b border-gray-300">
            <th scope="row" className="py-2 pr-2 text-left"><label htmlFor="mix-name">Mix name</label></th>
            <td><input id="mix-name" className={fieldStyle} value={mix.name ?? ""} onChange={(event) => edit("name", event.target.value)} /></td>
          </tr>
          <tr className="border-b border-gray-300">
            <th scope="row" className="py-2 pr-2 text-left"><label htmlFor="mix-cement-type">Cement type</label></th>
            <td>
              <select id="mix-cement-type" className={fieldStyle} value={mix.cement_type}
                onChange={(event) => edit("cement_type", event.target.value as Mix["cement_type"])}>
                {cementTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </td>
          </tr>
          {quantities.map(([field, label]) => (
            <tr key={field} className="border-b border-gray-300">
              <th scope="row" className="py-2 pr-2 text-left"><label htmlFor={field}>{label}</label></th>
              <td>
                <input id={field} className={fieldStyle} type="number" min={0} step="any" required
                  value={Number.isFinite(mix[field]) ? mix[field] : ""}
                  onChange={(event) => edit(field, event.target.valueAsNumber)} />
              </td>
            </tr>
          ))}
          <tr className="border-b border-gray-300">
            <th scope="row" className="py-2 pr-2 text-left"><label htmlFor="mix-admixtures">Admixtures (one per line)</label></th>
            <td><textarea id="mix-admixtures" className={fieldStyle} value={admixtures}
              onChange={(event) => setAdmixtures(event.target.value)} /></td>
          </tr>
          <tr>
            <th scope="row" className="py-2 pr-2 text-left"><label htmlFor="mix-notes">Notes</label></th>
            <td><textarea id="mix-notes" className={fieldStyle} value={mix.notes ?? ""}
              onChange={(event) => edit("notes", event.target.value)} /></td>
          </tr>
        </tbody>
      </table>
      <button type="submit" disabled={!valid}
        className="w-full rounded bg-black px-4 py-3 font-semibold text-white disabled:opacity-50">
        Confirm mix →
      </button>
    </form>
  );
}
