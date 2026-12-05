"use client";
// OWNED BY P2. Contract: calls onMix(mix) once the user confirms an extracted/typed mix.
import type { Mix } from "@/lib/types";

export default function MixInput({ onMix }: { onMix: (mix: Mix) => void }) {
  async function demo() {
    const r = await fetch("/api/extract", { method: "POST" }).then((x) => x.json());
    onMix(r.mix);
  }
  return (
    <button className="px-4 py-2 bg-black text-white rounded" onClick={demo}>
      Load demo mix
    </button>
  );
}
