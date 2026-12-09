"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, Lightbulb, Target } from "lucide-react";
import { useState } from "react";
import { MathBlock, MathText } from "@/components/ui/MathText";

export type PracticeProblem = { problem: string; hint: string; answer: string; steps: { title: string; explanation: string; math?: string }[] };

export function PracticeView({ p }: { p: PracticeProblem }) {
  const [hint, setHint] = useState(false);
  const [show, setShow] = useState(false);
  const [mine, setMine] = useState("");
  return (
    <div className="notebook rounded-[22px] border border-rule p-5 pl-12 sm:p-6 sm:pl-14" data-testid="practice-card">
      <p className="label flex items-center gap-1.5">
        <Target className="h-3.5 w-3.5" /> [ Your turn ]
      </p>
      <MathText as="p" text={p.problem} className="mt-3 text-[17px] font-semibold leading-relaxed" />
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          value={mine}
          onChange={(e) => setMine(e.target.value)}
          placeholder="Your answer (optional)"
          aria-label="Your answer"
          className="h-12 flex-1 rounded-[14px] border border-rule bg-card px-4 text-[16px] outline-none focus:border-indigo"
        />
        <button onClick={() => setHint(true)} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border border-rule bg-card px-4 font-semibold">
          <Lightbulb className="h-4 w-4" /> Hint
        </button>
        <button onClick={() => setShow(true)} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-4 font-semibold text-paper">
          <Eye className="h-4 w-4" /> Check
        </button>
      </div>
      <AnimatePresence>
        {hint && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="mt-3 overflow-hidden rounded-xl bg-hl/30 px-4 py-3 text-[15px]">
            <MathText text={p.hint} />
          </motion.div>
        )}
        {show && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
            <p className="label">[ Answer ]</p>
            <p className="mt-1 text-[20px] font-bold">
              <span className="hl">
                <MathText text={p.answer.includes("$") ? p.answer : `$${p.answer}$`} />
              </span>
            </p>
            {mine && <p className="mt-1 text-[14px] text-muted">You wrote: {mine}. Compare it with the steps below.</p>}
            <ol className="mt-4 space-y-4">
              {p.steps.map((s, i) => (
                <li key={i} className="relative pl-10">
                  <span className="absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full bg-ink text-[12px] text-paper">{i + 1}</span>
                  <p className="font-bold">
                    <MathText text={s.title} />
                  </p>
                  <MathText as="p" text={s.explanation} className="text-[15px] text-ink-2" />
                  {s.math && <MathBlock tex={s.math} className="mt-1.5 rounded-lg bg-paper-2 px-3 py-2" />}
                </li>
              ))}
            </ol>
            <p className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ok">
              <Check className="h-4 w-4" /> Saved in Practice
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
