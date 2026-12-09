"use client";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpenCheck, Lightbulb, Lock, RotateCcw, Share2, Sparkles, Target, Trash2, Wand2 } from "lucide-react";
import { MathBlock, MathText } from "@/components/ui/MathText";
import { cn, subjectColor } from "@/lib/utils";
import type { Answers, SolveView, Step } from "./types";

function StepItem({ s, i, delay = 0 }: { s: Step; i: number; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 0.8, 0.24, 1] }}
      className="relative pl-12"
      data-testid="step"
    >
      <span className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[13px] font-medium text-paper">{i + 1}</span>
      <p className="text-[16px] font-bold tracking-[-0.01em]">
        <MathText text={s.title} />
      </p>
      <MathText as="p" text={s.explanation} className="mt-1 text-[15.5px] leading-relaxed text-ink-2" />
      {s.math ? <MathBlock tex={s.math} className="mt-2 rounded-xl bg-paper-2 px-4 py-2.5 text-[15px]" /> : null}
    </motion.li>
  );
}

const FAKE = ["w-[88%]", "w-[72%]", "w-[80%]", "w-[64%]", "w-[76%]", "w-[58%]", "w-[84%]"];

export function SolutionView({
  view,
  answers,
  onUnlock,
  unlockLabel = "Show me every step",
  onSimpler,
  onPractice,
  onShare,
  onDelete,
  onAgain,
  busy,
  practiceLocked,
  unblurKey,
}: {
  view: SolveView;
  answers?: Answers;
  onUnlock?: () => void;
  unlockLabel?: string;
  onSimpler?: () => void;
  onPractice?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
  onAgain?: () => void;
  busy?: "simpler" | "practice" | null;
  practiceLocked?: boolean;
  unblurKey?: number;
}) {
  const color = subjectColor(view.subject);

  if (!view.readable)
    return (
      <div className="notebook rounded-[22px] border border-rule p-6 pl-12 text-center" data-testid="unreadable">
        <p className="text-[20px] font-bold">We couldn&apos;t read that one.</p>
        <MathText as="p" text={view.tip || "Try again with the whole exercise in the frame, in good light."} className="mx-auto mt-2 max-w-md text-[15px] text-muted" />
        {onAgain && (
          <button onClick={onAgain} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-paper">
            <RotateCcw className="h-4 w-4" /> Try another photo
          </button>
        )}
      </div>
    );

  const steps = view.unlocked && view.simpler?.length ? view.simpler : view.steps;
  const need = answers?.need;

  return (
    <article className="notebook overflow-hidden rounded-[22px] border border-rule shadow-[0_24px_60px_-30px_rgba(17,17,17,.35)]" data-testid="solution">
      <header className="flex gap-4 border-b border-rule bg-card/80 p-4 pl-12 backdrop-blur sm:p-5 sm:pl-12">
        {view.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={view.imageUrl} alt="Your exercise" className="h-20 w-24 shrink-0 rounded-xl object-cover ring-1 ring-rule sm:h-24 sm:w-32" />
        )}
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em]" style={{ background: `${color}14`, color }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
            {view.subject}
          </span>
          <h3 className="mt-2 line-clamp-2 text-[18px] font-bold leading-snug tracking-[-0.02em] sm:text-[20px]">
            <MathText text={view.title} />
          </h3>
          <p className="mt-0.5 text-[14px] text-muted">
            {view.topic} · {view.stepCount} steps
          </p>
        </div>
      </header>

      <div className="space-y-6 p-5 pl-12 sm:p-7 sm:pl-14">
        {view.problem && (
          <div>
            <p className="label">[ The exercise ]</p>
            <MathText as="p" text={view.problem} className="mt-2 text-[16px] leading-relaxed" />
          </div>
        )}

        {/* the answer */}
        <div
          className={cn("relative rounded-2xl border p-4", view.unlocked ? "border-ink/10 bg-card" : "cursor-pointer border-dashed border-ink/20 bg-card")}
          onClick={!view.unlocked ? onUnlock : undefined}
          data-testid="answer"
        >
          <p className="label">[ Final answer ]</p>
          {view.unlocked ? (
            <motion.div key={unblurKey} initial={{ filter: "blur(8px)", opacity: 0.4 }} animate={{ filter: "blur(0px)", opacity: 1 }} transition={{ duration: 0.8 }}>
              <span className="hl mt-2 inline-block text-[22px] font-bold sm:text-[24px]">
                <MathText text={view.answer?.includes("$") ? view.answer : `$${view.answer}$`} />
              </span>
            </motion.div>
          ) : (
            <div className="mt-2 flex items-center gap-3">
              <span className="blur-lock whitespace-nowrap text-[22px] font-bold" aria-hidden>
                x = 00
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[13px] font-semibold text-paper">
                <Lock className="h-3.5 w-3.5" /> Locked
              </span>
            </div>
          )}
        </div>

        {view.unlocked && need === "test" && view.tip && (
          <div className="flex gap-3 rounded-2xl bg-hl/30 p-4">
            <Target className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Remember this for the test</p>
              <MathText as="p" text={view.tip} className="text-[15px] text-ink-2" />
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <p className="label">[ Every step ]</p>
            {view.unlocked && view.simpler?.length ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-soft px-2.5 py-1 text-[12px] font-semibold text-indigo">
                <Wand2 className="h-3.5 w-3.5" /> Simpler words
              </span>
            ) : null}
          </div>
          <ol className="mt-4 space-y-6">
            {steps.map((s, i) => (
              <StepItem key={`${unblurKey}-${i}-${s.title}`} s={s} i={i} delay={view.unlocked ? i * 0.08 : 0} />
            ))}
          </ol>

          {!view.unlocked && view.lockedTitles > 0 && (
            <div className="relative mt-6" data-testid="locked-steps">
              <ol className="space-y-6" aria-hidden>
                {Array.from({ length: view.lockedTitles }).map((_, i) => (
                  <li key={i} className="blur-lock relative pl-12">
                    <span className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[13px] text-paper">{i + 2}</span>
                    <div className={cn("h-4 rounded bg-ink/70", FAKE[i % FAKE.length])} />
                    <div className="mt-2.5 h-3 w-[92%] rounded bg-ink/25" />
                    <div className="mt-2 h-3 w-[70%] rounded bg-ink/25" />
                  </li>
                ))}
              </ol>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-paper/40 to-paper/90" />
              <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-3 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-paper shadow-lg">
                  <Lock className="h-5 w-5" />
                </span>
                <p className="text-[15px] font-semibold">
                  {view.lockedTitles} more step{view.lockedTitles > 1 ? "s" : ""} and the answer
                </p>
                {onUnlock && (
                  <button
                    onClick={onUnlock}
                    data-testid="unlock"
                    className="cta inline-flex h-[54px] items-center gap-3 rounded-full bg-ink pl-6 pr-2 text-[16px] font-semibold text-paper"
                  >
                    {unlockLabel}
                    <span className="cta-arrow grid h-10 w-10 place-items-center rounded-full bg-hl text-ink">
                      <Sparkles className="h-4.5 w-4.5" />
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {view.unlocked && view.check && (
          <div className="flex gap-3 rounded-2xl border border-rule bg-card p-4">
            <BookOpenCheck className="mt-0.5 h-5 w-5 shrink-0 text-ok" />
            <div>
              <p className="font-bold">Check it yourself</p>
              <MathText as="p" text={view.check} className="text-[15px] text-ink-2" />
            </div>
          </div>
        )}
        {view.unlocked && need !== "test" && view.tip && (
          <div className="flex gap-3 rounded-2xl border border-rule bg-card p-4">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#ca8a04]" />
            <div>
              <p className="font-bold">Tip for the test</p>
              <MathText as="p" text={view.tip} className="text-[15px] text-ink-2" />
            </div>
          </div>
        )}

        {view.unlocked && (onSimpler || onPractice || onShare) && (
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            {onSimpler && (
              <button onClick={onSimpler} disabled={!!busy} data-testid="simpler" className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-4 text-[15px] font-semibold text-paper transition active:scale-[0.97] disabled:opacity-60">
                <Wand2 className={cn("h-4.5 w-4.5", busy === "simpler" && "animate-spin")} />
                {busy === "simpler" ? "Rewriting…" : "Explain again"}
              </button>
            )}
            {onPractice && (
              <button onClick={onPractice} disabled={!!busy} data-testid="practice" className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border border-rule bg-card px-4 text-[15px] font-semibold transition active:scale-[0.97] disabled:opacity-60">
                {practiceLocked ? <Lock className="h-4 w-4" /> : <Target className={cn("h-4.5 w-4.5", busy === "practice" && "animate-pulse")} />}
                {busy === "practice" ? "Writing one…" : "Practice a similar one"}
              </button>
            )}
            {onShare && (
              <button onClick={onShare} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border border-rule bg-card px-4 text-[15px] font-semibold transition active:scale-[0.97]">
                <Share2 className="h-4.5 w-4.5" /> Share
              </button>
            )}
            {onDelete && (
              <button onClick={onDelete} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] px-4 text-[15px] font-semibold text-muted transition hover:text-red-600 active:scale-[0.97]">
                <Trash2 className="h-4.5 w-4.5" /> Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
