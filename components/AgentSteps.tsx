"use client";
import { useEffect, useRef, useState } from "react";
import type { OptimizeStep } from "@/lib/types";

const icons: Record<OptimizeStep["kind"], string> = {
  thought: "🤔", tool_call: "🔧", tool_result: "📊", final: "✅",
};

export default function AgentSteps({ steps }: { steps: OptimizeStep[] }) {
  const [frame, setFrame] = useState<{ steps: OptimizeStep[]; count: number }>({ steps, count: 0 });
  const log = useRef<HTMLOListElement>(null);
  const count = frame.steps === steps ? frame.count : 0;

  useEffect(() => {
    let next = 0;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 400;
    if (!steps.length) return;
    const timer = window.setInterval(() => {
      next = delay ? next + 1 : steps.length;
      setFrame({ steps, count: next });
      if (next >= steps.length) window.clearInterval(timer);
    }, delay);
    return () => window.clearInterval(timer);
  }, [steps]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [count]);

  return (
    <ol ref={log} aria-label="Optimization steps" aria-live="polite"
      className="max-h-52 space-y-1 overflow-y-auto rounded border p-3 font-mono text-sm">
      {steps.slice(0, count).map((step, index) => (
        <li key={index}><span aria-hidden="true">{icons[step.kind]}</span> {step.message}</li>
      ))}
    </ol>
  );
}
