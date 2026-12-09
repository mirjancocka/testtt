"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = ["Reading your exercise", "Spotting the subject", "Picking the method", "Working it out", "Checking the answer"];
const DOTS = [
  [22, 30],
  [48, 26],
  [71, 34],
  [30, 52],
  [58, 55],
  [80, 60],
  [40, 72],
];

// The work being done: a scan over THEIR photo, named steps that tick, a % that holds at 99 until the real work ends.
export function Solving({ image, done, onFinished }: { image: string | null; done: boolean; onFinished: () => void }) {
  const reduce = useReducedMotion();
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const start = useRef(0);
  const finished = useRef(false);

  useEffect(() => {
    start.current = performance.now();
    let raf = 0;
    const tick = () => {
      const t = (performance.now() - start.current) / 1000;
      // eases toward 99 over ~9 s, never reaches it on its own
      const target = 99 * (1 - Math.exp(-t / 3.2));
      setPct((p) => (finished.current ? p : Math.max(p, Math.min(99, target))));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!done || finished.current) return;
    finished.current = true;
    let raf = 0;
    const from = pct;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / 450);
      setPct(from + (100 - from) * k);
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        setReady(true);
        setTimeout(onFinished, reduce ? 300 : 1100);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const activeStep = Math.min(STEPS.length - 1, Math.floor((pct / 100) * STEPS.length));
  const R = 26;
  const C = 2 * Math.PI * R;

  return (
    <div className="w-full" data-testid="solving" aria-live="polite">
      <div className="grid items-center gap-5 sm:grid-cols-[1.1fr_1fr] sm:gap-8">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-paper-2 ring-1 ring-rule">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="Your exercise" className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-indigo/[0.06]" />
          {!ready && <div className="scan-line" />}
          {DOTS.map(([x, y], i) => (
            <motion.span
              key={i}
              className="absolute h-2.5 w-2.5 rounded-full bg-indigo shadow-[0_0_0_4px_rgba(79,70,229,.2)]"
              style={{ left: `${x}%`, top: `${y}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={pct > 8 + i * 9 ? { scale: 1, opacity: 1 } : {}}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
            />
          ))}
          {["left-3 top-3 border-l-[3px] border-t-[3px] rounded-tl-xl", "right-3 top-3 border-r-[3px] border-t-[3px] rounded-tr-xl", "left-3 bottom-3 border-l-[3px] border-b-[3px] rounded-bl-xl", "right-3 bottom-3 border-r-[3px] border-b-[3px] rounded-br-xl"].map((c) => (
            <span key={c} className={cn("absolute h-8 w-8 border-white drop-shadow", c)} />
          ))}
          <AnimatePresence>
            {ready && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 grid place-items-center bg-ink/35 backdrop-blur-[2px]"
              >
                <motion.span
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 16 }}
                  className="grid h-16 w-16 place-items-center rounded-full bg-hl text-ink shadow-xl"
                >
                  <Check className="h-8 w-8" strokeWidth={3} />
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div>
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0">
              <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
                <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-rule)" strokeWidth="6" />
                <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-indigo)" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
              </svg>
              <span className="absolute inset-0 grid place-items-center font-mono text-[14px] font-medium tabular-nums" data-testid="solving-pct">
                {Math.floor(pct)}%
              </span>
            </div>
            <div className="min-w-0">
              <AnimatePresence mode="wait">
                {ready ? (
                  <motion.p key="r" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-[20px] font-bold tracking-[-0.02em]">
                    Your solution is ready.
                  </motion.p>
                ) : (
                  <motion.p key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[20px] font-bold tracking-[-0.02em]">
                    Solving your exercise…
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="text-[14px] text-muted">Usually about 10 seconds</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2.5">
            {STEPS.map((s, i) => {
              const state = ready || i < activeStep ? "done" : i === activeStep ? "now" : "next";
              return (
                <li key={s} className={cn("flex items-center gap-3 text-[15px] transition-colors", state === "next" ? "text-muted/60" : "text-ink")}>
                  <span
                    className={cn(
                      "grid h-6 w-6 place-items-center rounded-md border transition-all duration-300",
                      state === "done" ? "border-ink bg-ink text-paper" : state === "now" ? "border-indigo text-indigo" : "border-rule",
                    )}
                  >
                    {state === "done" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : state === "now" ? <Sparkles className="h-3.5 w-3.5 animate-pulse" /> : null}
                  </span>
                  {s}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
