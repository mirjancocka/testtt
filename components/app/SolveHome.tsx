"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TryFlow } from "@/components/funnel/TryFlow";
import { AFTER_PAY, Quiz } from "@/components/funnel/Quiz";
import type { Answers, SolveView, Viewer } from "@/components/funnel/types";

type Usage = { solve: { used: number; limit: number }; simpler: { used: number; limit: number }; practice: { used: number; limit: number } };

export function SolveHome({ viewer, answers, usage, initial }: { viewer: Viewer; answers: Answers; usage: Usage; initial: SolveView | null }) {
  const router = useRouter();
  const [tuned, setTuned] = useState(!!answers.style || viewer?.tier === "free");
  const paid = viewer && viewer.tier !== "free";
  const pct = usage.solve.limit ? Math.min(100, (usage.solve.used / usage.solve.limit) * 100) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label">[ Solve ]</p>
          <h1 className="mt-2 text-[32px] font-bold leading-tight tracking-[-0.04em] sm:text-[40px]">What are you stuck on?</h1>
        </div>
        {paid && (
          <div className="w-full rounded-[16px] border border-rule bg-card px-4 py-3 sm:w-[240px]" data-testid="usage">
            <div className="flex justify-between text-[13px]">
              <span className="font-semibold">Solves this month</span>
              <span className="tabular-nums text-muted">
                {usage.solve.used} / {usage.solve.limit}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-rule">
              <div className="h-full rounded-full bg-indigo transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </div>

      {paid && !tuned && (
        <div className="mt-6 rounded-[22px] border border-rule bg-card p-5 sm:p-6">
          <Quiz
            questions={AFTER_PAY}
            intro="Tune Snapsolve: 2 questions"
            onAnswer={(key, value) =>
              fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [key]: value }) }).catch(() => null)
            }
            onDone={() => {
              setTuned(true);
              fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "feature_used", detail: "tune" }) }).catch(() => null);
            }}
          />
        </div>
      )}

      <div className="mt-6">
        <TryFlow viewer={viewer} answers={answers} initial={initial} variant="app" onChange={() => router.refresh()} />
      </div>
    </div>
  );
}
