"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Camera, Check, ChevronDown, Clock, DollarSign, FolderOpen, ListChecks, Moon, Target, Wand2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { MainButton } from "@/components/ui/MainButton";
import { CountUp, Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

export const CTA = "Solve my homework";

export function TopBar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div className="fixed inset-x-0 z-40 px-3" style={{ top: "calc(14px + env(safe-area-inset-top))" }}>
      <nav
        className={cn(
          "mx-auto flex h-[60px] max-w-[980px] items-center justify-between rounded-[24px] border px-3 pl-4 transition-all duration-300",
          scrolled ? "border-ink/[0.09] bg-paper/80 shadow-[0_10px_30px_-18px_rgba(17,17,17,.35)] backdrop-blur-xl" : "border-transparent bg-paper/40 backdrop-blur-md",
        )}
      >
        <Logo />
        <div className="hidden items-center gap-7 text-[14.5px] font-medium text-ink-2 md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#features" className="hover:text-ink">Features</a>
          <a href="#questions" className="hover:text-ink">Questions</a>
        </div>
        <div className="flex items-center gap-1.5">
          <Link href="/login" className="h-10 rounded-full px-3.5 text-[14.5px] font-semibold leading-10 text-ink-2 hover:text-ink" data-testid="nav-login">
            Log in
          </Link>
          <MainButton href="#try" size="sm" className="hidden sm:inline-flex">
            {CTA}
          </MainButton>
        </div>
      </nav>
    </div>
  );
}

export function SectionTitle({ label, title, sub, night }: { label: string; title: React.ReactNode; sub?: string; night?: boolean }) {
  return (
    <Reveal className="mx-auto max-w-[720px] text-center">
      <p className={cn("label", night && "!text-white/50")}>[ {label} ]</p>
      <h2 className={cn("display mt-4 text-[38px] sm:text-[52px]", night && "text-white")}>{title}</h2>
      {sub && <p className={cn("mx-auto mt-4 max-w-[560px] text-[17px] leading-relaxed", night ? "text-white/60" : "text-muted")}>{sub}</p>}
    </Reveal>
  );
}

export function Problem() {
  const items = [
    { I: Moon, t: "It's 11 PM and nobody can help", d: "Your teacher is asleep, the group chat is quiet, and it's due at 8." },
    { I: BookOpen, t: "The answer key skips the method", d: "\"x = 3\". Great. But how? And what about the test, when there's no key?" },
    { I: DollarSign, t: "Tutors cost $40 an hour", d: "And they're not there at 11 PM either." },
  ];
  return (
    <section className="px-5 py-16 sm:py-28">
      <SectionTitle label="The problem" title={<>Stuck isn&apos;t the problem. <span className="fade-line">Staying stuck is.</span></>} />
      <div className="mx-auto mt-12 grid max-w-[1120px] gap-4 sm:grid-cols-3">
        {items.map((x, i) => (
          <Reveal key={x.t} delay={i * 0.06} className="notebook rounded-[20px] border border-rule p-6 pl-12">
            <x.I className="h-6 w-6 text-indigo" />
            <p className="mt-4 text-[19px] font-bold tracking-[-0.02em]">{x.t}</p>
            <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{x.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative mx-auto aspect-[9/17] w-[210px] rounded-[34px] border-[6px] border-[#1c1c1f] bg-paper shadow-[0_30px_60px_-30px_rgba(17,17,17,.6)]", className)}>
      <div className="absolute left-1/2 top-2 z-10 h-5 w-16 -translate-x-1/2 rounded-full bg-[#1c1c1f]" />
      <div className="absolute inset-0 overflow-hidden rounded-[28px] pt-9">{children}</div>
    </div>
  );
}

function Loop({ children }: { children: (k: number) => React.ReactNode }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((x) => x + 1), 4200);
    return () => clearInterval(t);
  }, []);
  return <>{children(k)}</>;
}

export function HowItWorks() {
  const steps = [
    {
      n: "01",
      t: "Snap the exercise",
      d: "Printed or handwritten. One photo, the whole question.",
      v: (
        <PhoneFrame>
          <div className="absolute inset-x-3 top-12 rotate-[-2deg] rounded-lg bg-[#fdfcf7] p-3 font-hand text-[#1f2a44] shadow">
            <p className="text-[11px] opacity-60">#12 Physics</p>
            <p className="text-[14px] font-bold">a = 3 m/s², t = 8 s. Distance?</p>
          </div>
          <div className="scan-line" />
          <div className="absolute bottom-5 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-ink text-paper">
            <Camera className="h-5 w-5" />
          </div>
        </PhoneFrame>
      ),
    },
    {
      n: "02",
      t: "Watch it get solved",
      d: "About 10 seconds. Snapsolve reads it, picks the method, checks the answer.",
      v: (
        <PhoneFrame>
          <Loop>
            {(k) => (
              <div key={k} className="space-y-2.5 px-4 pt-6">
                {["Reading your exercise", "Picking the method", "Working it out", "Checking the answer"].map((s, i) => (
                  <motion.div key={s} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.7 }} className="flex items-center gap-2 text-[12px]">
                    <motion.span initial={{ backgroundColor: "rgba(17,17,17,0)" }} animate={{ backgroundColor: "rgba(17,17,17,1)" }} transition={{ delay: 0.5 + i * 0.7 }} className="grid h-4 w-4 place-items-center rounded text-white ring-1 ring-ink/30">
                      <Check className="h-3 w-3" />
                    </motion.span>
                    {s}
                  </motion.div>
                ))}
              </div>
            )}
          </Loop>
        </PhoneFrame>
      ),
    },
    {
      n: "03",
      t: "Read every step",
      d: "The answer, every step in plain words, and how to check it yourself.",
      v: (
        <PhoneFrame>
          <div className="space-y-3 px-4 pt-4 text-[11.5px]">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">Final answer</p>
            <p className="hl text-[16px] font-bold">d = 96 m</p>
            {["Write what you know", "Pick the formula d = ½at²", "Plug in: ½ · 3 · 8²", "Multiply: 1.5 · 64 = 96"].map((s, i) => (
              <div key={s} className="flex gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-[9px] text-paper">{i + 1}</span>
                <span className="font-semibold">{s}</span>
              </div>
            ))}
          </div>
        </PhoneFrame>
      ),
    },
  ];
  return (
    <section id="how" className="scroll-mt-24 bg-paper-2/60 px-5 py-16 sm:py-28">
      <SectionTitle label="How it works" title={<>Three taps. <span className="fade-line">Then you get it.</span></>} />
      <div className="mx-auto mt-14 grid max-w-[1120px] gap-10 sm:grid-cols-3 sm:gap-6">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.06} className="text-center">
            {s.v}
            <p className="mt-6 font-mono text-[12px] tracking-[0.18em] text-muted">{s.n}</p>
            <p className="mt-1 text-[21px] font-bold tracking-[-0.02em]">{s.t}</p>
            <p className="mx-auto mt-1.5 max-w-[280px] text-[15.5px] text-muted">{s.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Features() {
  const f = [
    {
      I: ListChecks,
      t: "Photo to steps",
      d: "Not just the answer: every move, with why it works.",
      v: (k: number) => (
        <div key={k} className="space-y-2">
          {["Factor out the 2", "Use the zero rule", "Solve both parts"].map((s, i) => (
            <motion.div key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.5 }} className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-[13px] font-semibold ring-1 ring-rule">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-paper">{i + 1}</span>
              {s}
            </motion.div>
          ))}
        </div>
      ),
    },
    {
      I: Wand2,
      t: "Explain again",
      d: "Didn't click? Same steps, simpler words, an everyday comparison.",
      v: (k: number) => (
        <div key={k} className="space-y-2">
          <div className="rounded-lg bg-card px-3 py-2 text-[12.5px] text-muted ring-1 ring-rule">Apply the distributive property to expand…</div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 }} className="rounded-lg bg-indigo-soft px-3 py-2 text-[12.5px] font-medium text-ink">
            Multiply the number outside by <b>each</b> thing inside the parentheses. Like handing out snacks: everyone gets one.
          </motion.div>
        </div>
      ),
    },
    {
      I: Target,
      t: "Practice",
      d: "A similar exercise to check yourself before the test.",
      v: (k: number) => (
        <div key={k} className="rounded-lg bg-card p-3 ring-1 ring-rule">
          <p className="text-[12px] text-muted">Your turn</p>
          <p className="font-hand text-[18px] font-bold">5x − 7 = 18</p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-1 flex items-center gap-2 font-hand text-[17px]">
            x = 5 <span className="grid h-5 w-5 place-items-center rounded-full bg-ok text-white"><Check className="h-3 w-3" /></span>
          </motion.div>
        </div>
      ),
    },
    {
      I: FolderOpen,
      t: "History",
      d: "Every exercise you solved, saved by subject. Perfect for review night.",
      v: (k: number) => (
        <div key={k} className="space-y-1.5">
          {[
            ["Algebra", "#4f46e5", "Quadratic by factoring"],
            ["Chemistry", "#16a34a", "Balance C₃H₈ combustion"],
            ["Physics", "#ea580c", "Distance from rest"],
          ].map(([s, c, t], i) => (
            <motion.div key={s} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.3 }} className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-[12.5px] ring-1 ring-rule">
              <span className="h-2 w-2 rounded-full" style={{ background: c }} />
              <span className="font-semibold">{t}</span>
              <span className="ml-auto text-muted">{s}</span>
            </motion.div>
          ))}
        </div>
      ),
    },
  ];
  return (
    <section id="features" className="scroll-mt-24 px-5 py-16 sm:py-28">
      <SectionTitle label="What you get" title={<>Like a tutor in your pocket. <span className="fade-line">At 11 PM.</span></>} />
      <div className="mx-auto mt-12 grid max-w-[1120px] gap-4 sm:grid-cols-2">
        {f.map((x, i) => (
          <Reveal key={x.t} delay={i * 0.06} className="rounded-[22px] border border-rule bg-card p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-paper">
                <x.I className="h-5 w-5" />
              </span>
              <p className="text-[20px] font-bold tracking-[-0.02em]">{x.t}</p>
            </div>
            <p className="mt-2 text-[15.5px] text-muted">{x.d}</p>
            <div className="mt-5 min-h-[130px] rounded-2xl bg-paper-2 p-4">
              <Loop>{x.v}</Loop>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function WhatChanges() {
  const facts = [
    { n: 10, s: " s", l: "to solve a photo, about" },
    { n: 3, s: "", l: "free solves a day, no card" },
    { n: 24, s: "/7", l: "help, even at midnight" },
  ];
  return (
    <section className="on-night bg-night px-5 py-16 text-white sm:py-28">
      <SectionTitle night label="What changes" title={<>Homework in 10 minutes. <span className="fade-line">Tests without panic.</span></>} />
      <div className="mx-auto mt-12 grid max-w-[1120px] gap-4 sm:grid-cols-3">
        {facts.map((f, i) => (
          <Reveal key={f.l} delay={i * 0.06} className="rounded-[22px] bg-white/[0.04] p-7 ring-1 ring-white/10">
            <p className="text-[56px] font-bold tracking-[-0.04em]">
              <CountUp to={f.n} suffix={f.s} />
            </p>
            <p className="text-[16px] text-white/60">{f.l}</p>
          </Reveal>
        ))}
      </div>
      <Compare />
    </section>
  );
}

function Compare() {
  const rows: [string, boolean | string, boolean | string, boolean | string][] = [
    ["Shows every step", false, true, true],
    ["Explains it again, simpler", false, true, true],
    ["Available at 11 PM", true, false, true],
    ["A similar exercise to practice", false, true, true],
    ["To start", "Free", "$40+/hour", "Try it free"],
  ];
  const cell = (v: boolean | string) =>
    typeof v === "string" ? <span className="text-[14px] font-semibold">{v}</span> : v ? <Check className="mx-auto h-5 w-5 text-hl" /> : <X className="mx-auto h-5 w-5 text-white/30" />;
  return (
    <Reveal className="mx-auto mt-10 max-w-[880px] overflow-hidden rounded-[22px] ring-1 ring-white/10">
      <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] bg-white/[0.06] px-4 py-3 text-center text-[13px] font-semibold text-white/70 sm:px-6">
        <span className="text-left">The usual way vs.</span>
        <span>Answer key</span>
        <span>Tutor</span>
        <span className="text-white">Snapsolve</span>
      </div>
      {rows.map((r) => (
        <div key={r[0]} className="grid grid-cols-[1.4fr_1fr_1fr_1fr] items-center border-t border-white/10 px-4 py-3.5 text-center sm:px-6">
          <span className="text-left text-[14.5px] text-white/80">{r[0]}</span>
          {cell(r[1])}
          {cell(r[2])}
          <span className="rounded-lg bg-white/[0.06] py-1">{cell(r[3])}</span>
        </div>
      ))}
    </Reveal>
  );
}

const QA = [
  { q: "Is this cheating?", a: "Not the way you use it. Snapsolve shows the method step by step so you can do the next one alone, and Practice gives you a similar exercise to prove it. Check your school's rules for graded work." },
  { q: "What subjects does it handle?", a: "Math from pre-algebra to calculus and statistics, plus chemistry, physics and biology problems. It reads printed and handwritten exercises." },
  { q: "What if my photo is blurry?", a: "Snapsolve tells you kindly what to retake (light, focus, framing) and the try doesn't count against your free solves." },
  { q: "Where do my photos go?", a: "They're stored privately in our database (Supabase) and only you can see them. Delete any exercise, or your whole account, in two taps." },
  { q: "Is it always right?", a: "It double-checks its work and gives you a way to check the answer yourself, but like any tutor it can make mistakes. If something looks off, tap Explain again." },
  { q: "How much does it cost?", a: "You try it free first. The plans show up once your first solution is ready." },
];

export function Questions() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="questions" className="scroll-mt-24 px-5 py-16 sm:py-28">
      <SectionTitle label="Questions" title="The honest answers." />
      <div className="mx-auto mt-10 max-w-[760px] divide-y divide-rule overflow-hidden rounded-[22px] border border-rule bg-card">
        {QA.map((x, i) => (
          <div key={x.q}>
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-[17px] font-semibold sm:px-7">
              {x.q}
              <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted transition", open === i && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-5 pb-5 text-[15.5px] leading-relaxed text-muted sm:px-7">
                  {x.a}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="px-5 pb-20 sm:pb-28">
      <Reveal className="notebook mx-auto max-w-[1120px] overflow-hidden rounded-[28px] border border-rule px-6 py-14 pl-14 text-center sm:py-20">
        <Clock className="mx-auto h-8 w-8 text-indigo" />
        <h2 className="display mx-auto mt-5 max-w-[700px] text-[38px] sm:text-[56px]">
          Tonight, homework takes <span className="hl">10 minutes.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-[480px] text-[17px] text-muted">Snap the exercise you&apos;re stuck on right now. See the first step for free.</p>
        <div className="mt-8 flex justify-center">
          <MainButton href="#try">{CTA}</MainButton>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-rule px-5 pt-14">
      <div className="mx-auto grid max-w-[1120px] gap-8 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-[300px] text-[14.5px] text-muted">Snap your homework, get the steps.</p>
        </div>
        <div className="space-y-2 text-[14.5px]">
          <p className="label">Product</p>
          <a href="#how" className="block text-ink-2 hover:text-ink">How it works</a>
          <a href="#questions" className="block text-ink-2 hover:text-ink">Questions</a>
          <Link href="/login" className="block text-ink-2 hover:text-ink">Log in</Link>
        </div>
        <div className="space-y-2 text-[14.5px]">
          <p className="label">Legal</p>
          <Link href="/terms" className="block text-ink-2 hover:text-ink">Terms</Link>
          <Link href="/privacy" className="block text-ink-2 hover:text-ink">Privacy</Link>
          <p className="text-muted">© {new Date().getFullYear()} Snapsolve</p>
        </div>
      </div>
      {/* decorative wordmark, drawn by CSS so it is not read as text */}
      <div
        aria-hidden
        data-word="Snapsolve"
        className="pointer-events-none mt-10 select-none text-center text-[22vw] before:content-[attr(data-word)] font-bold leading-[0.8] tracking-[-0.06em] sm:text-[18vw]"
        style={{ opacity: 0.13, WebkitMaskImage: "linear-gradient(#000 30%, transparent)", maskImage: "linear-gradient(#000 30%, transparent)" }}
      />
    </footer>
  );
}

export function StickyMobileCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => {
      const t = document.getElementById("try");
      if (!t) return;
      const r = t.getBoundingClientRect();
      setShow(r.bottom < 0);
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="fixed inset-x-0 bottom-0 z-30 p-3 sm:hidden" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
          <MainButton href="#try" size="md" className="w-full">
            {CTA}
          </MainButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
