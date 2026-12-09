"use client";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Camera, Check, Moon, Pause, Play, RotateCcw, Wand2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const SCENES = [
  { d: 7.5, cap: "11:48 PM. Problem 7. Still stuck." },
  { d: 7.5, cap: "The answer key says x = 3. It doesn't say how." },
  { d: 8, cap: "So you snap it." },
  { d: 9, cap: "And every step shows up, in plain words." },
  { d: 8, cap: "Still lost? Explain it again, simpler." },
  { d: 8, cap: "Then try a similar one. On your own." },
  { d: 8, cap: "Homework done in 10 minutes. And you get it." },
];
const TOTAL = SCENES.reduce((a, s) => a + s.d, 0);

function Notebook({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("notebook rounded-2xl p-5 pl-12 font-hand text-[#1f2a44] shadow-2xl", className)}>{children}</div>;
}

function Scene({ i }: { i: number }) {
  const ease = [0.22, 0.8, 0.24, 1] as const;
  const up = (d = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease } });
  switch (i) {
    case 0:
      return (
        <div className="relative flex h-full items-center justify-center gap-6">
          <motion.div {...up(0)} className="absolute right-[8%] top-[10%] flex items-center gap-2 font-mono text-[13px] text-white/50">
            <Moon className="h-4 w-4" /> 11:48 PM
          </motion.div>
          <motion.div {...up(0.2)} className="w-[78%] max-w-[420px] rotate-[-2deg]">
            <Notebook className="bg-[#fdfcf7]">
              <p className="text-[15px] opacity-60">Algebra 2 · HW 4.3</p>
              <p className="mt-2 text-[20px]">#7 Solve for x:</p>
              <p className="whitespace-nowrap text-[24px] font-bold sm:text-[30px]">2x² − 5x − 3 = 0</p>
              <motion.p className="mt-2 text-[22px] text-red-500" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0.8] }} transition={{ delay: 1.6, duration: 2 }}>
                ??? <span className="line-through">x = 5</span>
              </motion.p>
            </Notebook>
          </motion.div>
        </div>
      );
    case 1:
      return (
        <div className="flex h-full items-center justify-center">
          <motion.div {...up(0.1)} className="w-[80%] max-w-[440px] rounded-2xl bg-white p-5 text-[#111] shadow-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#999]">Answer key · page 412</p>
            <div className="mt-3 space-y-2 text-[15px]">
              <p>5. x = −4</p>
              <p>6. x = 2, x = 7</p>
              <motion.p initial={{ backgroundSize: "0% 60%" }} animate={{ backgroundSize: "100% 60%" }} transition={{ delay: 1, duration: 0.8 }} className="hl hl-static w-fit font-bold">
                7. x = 3, x = −½
              </motion.p>
              <p>8. no solution</p>
            </div>
            <motion.p {...up(2.4)} className="mt-4 rounded-xl bg-[#f4f2ec] px-3 py-2 text-[14px] font-semibold">But how do you get there?</motion.p>
          </motion.div>
        </div>
      );
    case 2:
      return (
        <div className="flex h-full items-center justify-center">
          <motion.div {...up(0)} className="relative h-[86%] max-h-[420px] aspect-[9/16] rounded-[34px] border-[6px] border-[#222] bg-black shadow-2xl">
            <div className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-[#111]" />
            <div className="absolute inset-3 top-9 overflow-hidden rounded-[20px] bg-[#cfc8b8]">
              <div className="notebook absolute inset-3 rotate-[-2deg] rounded-lg p-3 pl-9 font-hand text-[#1f2a44]">
                <p className="text-[11px] opacity-60">#7 Solve for x:</p>
                <p className="text-[18px] font-bold">2x² − 5x − 3 = 0</p>
              </div>
              <div className="scan-line" />
              {["left-2 top-2 border-l-2 border-t-2", "right-2 top-2 border-r-2 border-t-2", "left-2 bottom-2 border-l-2 border-b-2", "right-2 bottom-2 border-r-2 border-b-2"].map((c) => (
                <span key={c} className={cn("absolute h-6 w-6 rounded-sm border-white", c)} />
              ))}
            </div>
            <motion.div initial={{ scale: 1 }} animate={{ scale: [1, 0.85, 1] }} transition={{ delay: 1.4, duration: 0.4 }} className="absolute bottom-4 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-white">
              <Camera className="h-5 w-5 text-[#111]" />
            </motion.div>
          </motion.div>
        </div>
      );
    case 3:
      return (
        <div className="flex h-full items-center justify-center">
          <div className="w-[84%] max-w-[460px] rounded-2xl bg-white p-5 text-[#111] shadow-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#999]">Every step</p>
            {[
              ["Find two numbers", "They multiply to 2·(−3) = −6 and add to −5: −6 and 1."],
              ["Split the middle", "2x² − 6x + x − 3 = 0"],
              ["Factor", "(2x + 1)(x − 3) = 0"],
              ["Solve each part", "x = −½ or x = 3"],
            ].map(([t, e], k) => (
              <motion.div key={t} {...up(0.4 + k * 1.2)} className="mt-3 flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#111] font-mono text-[12px] text-white">{k + 1}</span>
                <div>
                  <p className="text-[15px] font-bold">{t}</p>
                  <p className="text-[14px] text-[#555]">{e}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      );
    case 4:
      return (
        <div className="flex h-full items-center justify-center">
          <div className="w-[84%] max-w-[460px] space-y-3">
            <motion.div {...up(0)} className="rounded-2xl bg-white/10 p-4 text-[15px] text-white/60 ring-1 ring-white/10">
              Split the middle term using the product of a and c…
            </motion.div>
            <motion.div {...up(0.9)} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-[#111]">
              <Wand2 className="h-4 w-4 text-indigo" /> Explain again
            </motion.div>
            <motion.div {...up(1.9)} className="rounded-2xl bg-white p-4 text-[15px] text-[#111] shadow-2xl">
              Think of it like a puzzle: find two numbers that <b>multiply</b> to −6 and <b>add</b> to −5. Those are −6 and 1. Now use them to split −5x into −6x + x.
            </motion.div>
          </div>
        </div>
      );
    case 5:
      return (
        <div className="flex h-full items-center justify-center">
          <motion.div {...up(0)} className="w-[80%] max-w-[420px]">
            <Notebook className="bg-[#fdfcf7]">
              <p className="text-[14px] opacity-60">Your turn</p>
              <p className="text-[26px] font-bold">3x² + 7x + 2 = 0</p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="mt-1 text-[22px]">
                (3x + 1)(x + 2) = 0
              </motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }} className="text-[22px]">
                x = −⅓, x = −2
              </motion.p>
            </Notebook>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 3.8, type: "spring", stiffness: 400, damping: 14 }} className="mx-auto -mt-5 grid h-14 w-14 place-items-center rounded-full bg-hl text-[#111] shadow-xl">
              <Check className="h-7 w-7" strokeWidth={3} />
            </motion.div>
          </motion.div>
        </div>
      );
    default:
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <motion.p {...up(0.1)} className="display text-[42px] text-white sm:text-[64px]">
            Done in <span className="hl text-[#111]">10 minutes.</span>
          </motion.p>
          <motion.a {...up(1.2)} href="#try" className="cta mt-6 inline-flex h-[56px] items-center gap-3 rounded-full bg-white pl-6 pr-2 text-[16px] font-semibold text-[#111]">
            Solve my homework
            <span className="cta-arrow grid h-10 w-10 place-items-center rounded-full bg-[#111] text-white">→</span>
          </motion.a>
        </div>
      );
  }
}

// Motion-design VSL in HTML/CSS/JS. public/vsl.mp4 replaces it when it exists.
export function Vsl({ hasVideo }: { hasVideo?: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (!inView || !playing || ended || reduce) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      setT((x) => {
        const n = x + (now - last) / 1000;
        if (n >= TOTAL) {
          setEnded(true);
          return TOTAL - 0.01;
        }
        return n;
      });
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, playing, ended, reduce]);

  let acc = 0;
  let idx = 0;
  for (let k = 0; k < SCENES.length; k++) {
    if (t < acc + SCENES[k].d) {
      idx = k;
      break;
    }
    acc += SCENES[k].d;
  }
  if (reduce && !ended) idx = 6;

  if (hasVideo)
    return (
      <div className="overflow-hidden rounded-[24px] ring-1 ring-white/10">
        <video src="/vsl.mp4" autoPlay muted playsInline controls className="w-full" />
      </div>
    );

  return (
    <div ref={ref} className="relative overflow-hidden rounded-[24px] bg-night-2 ring-1 ring-white/10" data-testid="vsl">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-2/3 -translate-x-1/2 rounded-full bg-indigo/25 blur-3xl" />
      <div className="relative aspect-[4/5] sm:aspect-[16/9]">
        <AnimatePresence mode="wait">
          <motion.div key={idx} className="absolute inset-0 pb-24 pt-6 sm:pb-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.45 }}>
            <Scene i={idx} />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-8 sm:pb-6">
          <AnimatePresence mode="wait">
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="text-center text-[20px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[28px]"
            >
              {SCENES[idx].cap}
            </motion.p>
          </AnimatePresence>
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={() => {
                if (ended) {
                  setT(0);
                  setEnded(false);
                  setPlaying(true);
                } else setPlaying(!playing);
              }}
              aria-label={ended ? "Replay" : playing ? "Pause" : "Play"}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              {ended ? <RotateCcw className="h-4 w-4" /> : playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <div className="flex flex-1 gap-1">
              {SCENES.map((s, k) => {
                const start = SCENES.slice(0, k).reduce((a, x) => a + x.d, 0);
                const p = Math.min(1, Math.max(0, (t - start) / s.d));
                return (
                  <button key={k} aria-label={`Scene ${k + 1}`} onClick={() => { setT(start); setEnded(false); setPlaying(true); }} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
                    <span className="block h-full bg-white" style={{ width: `${(reduce ? 1 : p) * 100}%` }} />
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] tabular-nums text-white/50">
              {Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
