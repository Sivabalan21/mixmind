"use client";
// OWNED BY P3. Contract: renders the agent's steps (animate them in one by one).
import type { OptimizeStep } from "@/lib/types";

export default function AgentSteps({ steps }: { steps: OptimizeStep[] }) {
  return (
    <ol className="text-sm space-y-1">
      {steps.map((s, i) => (
        <li key={i}>{s.message}</li>
      ))}
    </ol>
  );
}
