"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { History, ListChecks, Target, Wand2, X } from "lucide-react";
import { useEffect, useState } from "react";

// The unlock moment after paying: 3 short scenes in ~5 s, skippable.
export function UnlockFilm({ planName, onDone }: { planName: string; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(0);
  useEffect(() => {
    const ts = [setTimeout(() => setScene(1), 1600), setTimeout(() => setScene(2), 3500), setTimeout(onDone, reduce ? 1200 : 5000)];
    return () => ts.forEach(clearTimeout);
  }, [onDone, reduce]);

  const icons = [
    { I: ListChecks, l: "Every step" },
    { I: Wand2, l: "Explain again" },
    { I: planName.toLowerCase().includes("basic") ? History : Target, l: planName.toLowerCase().includes("basic") ? "History" : "Practice" },
  ];

  return (
    <div className="on-night fixed inset-0 z-[80] grid place-items-center overflow-hidden bg-night text-white" data-testid="unlock-film">
      <div className="dot-grid absolute inset-0" />
      <motion.div className="absolute left-1/2 top-[-20%] h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-indigo/40 blur-[120px]" animate={{ opacity: [0.4, 0.8, 0.5] }} transition={{ duration: 5 }} />
      <button onClick={onDone} aria-label="Skip" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
        <X className="h-5 w-5" />
      </button>
      <AnimatePresence mode="wait">
        {scene === 0 && (
          <motion.div key="a" className="relative text-center" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
            <p className="label !text-white/50">[ Unlocked ]</p>
            <p className="display mt-3 text-[44px] sm:text-[64px]">
              You&apos;re on <span className="hl text-[#111]">{planName}</span>
            </p>
          </motion.div>
        )}
        {scene === 1 && (
          <motion.div key="b" className="relative flex gap-4 sm:gap-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}>
            {icons.map(({ I, l }, i) => (
              <motion.div key={l} className="flex flex-col items-center gap-3" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15, type: "spring", stiffness: 300, damping: 20 }}>
                <span className="grid h-20 w-20 place-items-center rounded-[22px] bg-white/10 ring-1 ring-white/15 sm:h-24 sm:w-24">
                  <I className="h-9 w-9 text-hl" />
                </span>
                <span className="text-[15px] font-semibold">{l}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
        {scene === 2 && (
          <motion.p key="c" className="display relative text-[56px] sm:text-[80px]" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
            Let&apos;s go.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
