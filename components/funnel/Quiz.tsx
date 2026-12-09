"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type QOption = { value: string; label: string; line: string };
export type Question = { key: string; title: string; options: QOption[]; multi?: boolean };

function useTyped(text: string) {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState({ text, n: 0 });
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    const t = setInterval(() => {
      i++;
      setTyped({ text, n: i });
      if (i >= text.length) clearInterval(t);
    }, 18);
    return () => clearInterval(t);
  }, [text, reduce]);
  const n = reduce ? text.length : typed.text === text ? typed.n : 0;
  return [text.slice(0, n), n >= text.length] as const;
}

// Kwop-style quiz: one question per screen that types itself, square ticks, a drawer line under the choice.
export function Quiz({
  questions,
  intro,
  onAnswer,
  onDone,
}: {
  questions: Question[];
  intro?: string;
  onAnswer: (key: string, value: string | string[]) => void;
  onDone: (all: Record<string, string | string[]>) => void;
}) {
  const [i, setI] = useState(0);
  const [all, setAll] = useState<Record<string, string | string[]>>({});
  const q = questions[i];
  const [typed, typedDone] = useTyped(q.title);
  const picked = all[q.key];

  function go(nextAll: Record<string, string | string[]>) {
    if (i + 1 < questions.length) setI(i + 1);
    else onDone(nextAll);
  }

  function pick(v: string) {
    if (q.multi) {
      const cur = Array.isArray(picked) ? picked : [];
      const nxt = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      setAll({ ...all, [q.key]: nxt });
      return;
    }
    if (picked === v) return;
    const nextAll = { ...all, [q.key]: v };
    setAll(nextAll);
    onAnswer(q.key, v);
    setTimeout(() => go(nextAll), 1300);
  }

  return (
    <div className="mx-auto w-full max-w-[460px]" data-testid="quiz">
      <div className="h-1 w-full overflow-hidden rounded-full bg-rule">
        <motion.div className="h-full bg-indigo" animate={{ width: `${((i + (picked ? 1 : 0)) / questions.length) * 100}%` }} transition={{ duration: 0.4 }} />
      </div>
      <div className="mt-3 flex h-6 items-center justify-between text-[13px] text-muted">
        {i > 0 ? (
          <button onClick={() => setI(i - 1)} className="inline-flex items-center gap-1 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Previous question
          </button>
        ) : (
          <span>{intro}</span>
        )}
        <span className="font-mono">
          {i + 1}/{questions.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.key} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
          <h2 className={cn("mt-5 min-h-[64px] text-[26px] font-bold leading-tight tracking-[-0.03em]", !typedDone && "caret")}>{typed}</h2>
          <ul className="mt-5 divide-y divide-rule overflow-hidden rounded-[18px] border border-rule bg-card">
            {q.options.map((o) => {
              const on = q.multi ? Array.isArray(picked) && picked.includes(o.value) : picked === o.value;
              return (
                <li key={o.value}>
                  <button onClick={() => pick(o.value)} className={cn("flex w-full items-center gap-3.5 px-4 py-4 text-left transition", on ? "bg-indigo-soft" : "hover:bg-paper-2")} data-testid={`opt-${o.value}`}>
                    <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border-2 transition", on ? "border-indigo bg-indigo text-white" : "border-ink/25")}>
                      {on && <Check className="h-3 w-3" strokeWidth={3.5} />}
                    </span>
                    <span className="text-[16px] font-semibold">{o.label}</span>
                  </button>
                  <AnimatePresence>
                    {on && !q.multi && (
                      <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-indigo-soft px-4 pb-4 pl-[52px] text-[14.5px] text-ink-2">
                        {o.line}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
          {q.multi && (
            <button
              onClick={() => {
                onAnswer(q.key, (picked as string[]) ?? []);
                go(all);
              }}
              className="mt-5 flex h-[56px] w-full items-center justify-center gap-2 rounded-[16px] bg-white text-[16px] font-semibold text-[#111] shadow-sm ring-1 ring-rule transition active:scale-[0.98] dark:bg-white"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export const AFTER_TRY: Question[] = [
  {
    key: "grade",
    title: "What grade are you in?",
    options: [
      { value: "middle school", label: "Middle school", line: "Got it. We'll keep every step short and simple." },
      { value: "9th or 10th grade", label: "9th or 10th grade", line: "Got it. Explanations at a freshman–sophomore level." },
      { value: "11th or 12th grade", label: "11th or 12th grade", line: "Got it. Ready for Algebra 2, Pre-calc, AP and SAT-style work." },
      { value: "college", label: "College", line: "Got it. We'll use the right terms and go deeper." },
    ],
  },
  {
    key: "need",
    title: "What do you need tonight?",
    options: [
      { value: "understand", label: "Understand how to do it", line: "Every step will say why, not just what." },
      { value: "check", label: "Check my answer", line: "Your answer and a quick way to check it, up top." },
      { value: "test", label: "Get ready for a test", line: "We'll flag the one method to remember for the test." },
    ],
  },
];

export const AFTER_PAY: Question[] = [
  {
    key: "subjects",
    multi: true,
    title: "Which classes do you want help with?",
    options: ["Algebra", "Geometry", "Calculus", "Chemistry", "Physics", "Biology", "Statistics"].map((s) => ({ value: s, label: s, line: "" })),
  },
  {
    key: "style",
    title: "How do you like your explanations?",
    options: [
      { value: "short", label: "Short and to the point", line: "One or two sentences per step." },
      { value: "detailed", label: "Detailed, with the why", line: "More reasoning behind every move." },
    ],
  },
];
