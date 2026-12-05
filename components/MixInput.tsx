"use client";

import { useEffect, useState } from "react";
import { DEMO_EXTRACT, DEMO_OVERDESIGNED, DEMO_TYPICAL } from "@/lib/demo/fixtures";
import type { ExtractResult, Mix } from "@/lib/types";
import MixTable from "./MixTable";

const modes = ["Camera/Upload", "Paste text", "Demo mixes"] as const;
const buttonStyle = "rounded bg-black px-4 py-2 text-white disabled:opacity-50";

export default function MixInput({ onMix }: { onMix: (mix: Mix) => void }) {
  const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ExtractResult>();
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function review(next: ExtractResult) {
    setResult(next);
    setRevision((previous) => previous + 1);
  }

  async function readMix() {
    setLoading(true);
    setError("");
    setResult(undefined);
    try {
      let request: RequestInit;
      if (mode === "Camera/Upload" && file) {
        const body = new FormData();
        body.append("file", file);
        request = { method: "POST", body };
      } else {
        request = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        };
      }
      const response = await fetch("/api/extract", request);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not read the mix sheet.");
      review(payload as ExtractResult);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read the mix sheet.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-label="Mix input" className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Mix input method">
        {modes.map((item) => (
          <button key={item} type="button" aria-pressed={mode === item} disabled={loading}
            className="rounded border px-3 py-2 aria-pressed:bg-black aria-pressed:text-white disabled:opacity-50"
            onClick={() => {
              if (mode === item) return;
              setMode(item);
              setError("");
              setResult(undefined);
            }}>
            {item}
          </button>
        ))}
      </div>
      {mode === "Camera/Upload" && (
        <div className="space-y-2">
          <label className="block" htmlFor="mix-sheet">Choose a mix sheet image</label>
          <input id="mix-sheet" type="file" accept="image/*" capture="environment" disabled={loading}
            onChange={(event) => {
              const selected = event.target.files?.[0];
              setFile(selected);
              setPreview(selected?.type.startsWith("image/") ? URL.createObjectURL(selected) : "");
              setError("");
              setResult(undefined);
            }} />
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element -- Local object URLs are not optimized.
            <img src={preview} alt="Selected mix sheet" className="max-h-40 rounded object-contain" />
          )}
        </div>
      )}
      {mode === "Paste text" && (
        <div className="space-y-2">
          <label className="block" htmlFor="mix-text">Mix sheet text</label>
          <textarea id="mix-text" rows={5} value={text} disabled={loading}
            onChange={(event) => {
              setText(event.target.value);
              setError("");
              setResult(undefined);
            }} className="w-full rounded border p-2" />
        </div>
      )}
      {mode === "Demo mixes" ? (
        <div className="flex flex-wrap gap-2">
          {[DEMO_OVERDESIGNED, DEMO_TYPICAL].map((mix) => (
            <button type="button" className={buttonStyle} key={mix.name}
              onClick={() => review({ ...DEMO_EXTRACT, mix })}>
              {mix.name}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className={buttonStyle} onClick={readMix}
          disabled={loading || (mode === "Camera/Upload" ? !file : !text.trim())}>
          Read mix sheet
        </button>
      )}
      {loading && (
        <p role="status" className="flex items-center gap-2">
          <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
          Reading your mix sheet…
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {result && <MixTable key={revision} result={result} onConfirm={onMix} />}
    </section>
  );
}
