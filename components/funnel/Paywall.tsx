"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { PLAN_COPY } from "@/lib/quotas";
import { money, shortName, tierOfName, type Answers, type KwopPlan } from "./types";

const FAQ = [
  { q: "Will it work for my homework?", a: "Snapsolve reads printed and handwritten exercises in math, chemistry, physics and more, from middle school to college. You already saw it work on yours." },
  { q: "Can I cancel?", a: "Yes, in 2 taps: Account → Billing → Cancel my subscription. You keep your plan until the end of the period you paid for." },
  { q: "What happens right after I pay?", a: "Your steps unlock right here, no reload, no email to check. Every new photo is solved in full from then on." },
];

export function personalLine(a?: Answers, subject?: string) {
  const s = subject && subject !== "Other" ? `${subject} ` : "";
  if (a?.need === "test") return `For your ${s}test: every step, plus the method to remember.`;
  if (a?.need === "check") return `For checking your ${s}homework: the answer and a quick way to check it.`;
  if (a?.need === "understand") return `So you really get it: every ${s}step, with the why.`;
  return `Every step of your ${s}exercise, in plain words.`;
}

function PlanRows({
  plans,
  period,
  selected,
  setSelected,
  recommended,
}: {
  plans: KwopPlan[];
  period: "month" | "year";
  selected: number;
  setSelected: (id: number) => void;
  recommended: number | null;
}) {
  return (
    <div className="space-y-3" role="radiogroup">
      {plans.map((p) => {
        const tier = tierOfName(p.name);
        const copy = tier !== "free" ? PLAN_COPY[tier] : null;
        const on = selected === p.id;
        const yearly = period === "year" && p.yearly;
        const perDay = yearly ? p.yearly!.per_day : p.per_day;
        return (
          <button
            key={p.id}
            role="radio"
            aria-checked={on}
            onClick={() => setSelected(p.id)}
            data-testid={`plan-${tier}`}
            className={cn(
              "relative flex w-full items-center gap-3.5 rounded-[18px] border-2 bg-card px-4 py-4 text-left transition active:scale-[0.99]",
              on ? "border-ink shadow-[0_10px_30px_-18px_rgba(17,17,17,.5)]" : "border-rule hover:border-ink/30",
            )}
          >
            {recommended === p.id && (
              <span className="absolute -top-2.5 left-4 rounded-full bg-hl px-2.5 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#111]">Most popular</span>
            )}
            <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", on ? "border-ink" : "border-ink/25")}>
              {on && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold tracking-[-0.01em]">{shortName(p.name)}</span>
              <span className="block text-[13px] text-muted">
                {yearly ? `${money(p.yearly!.price_cents)} / year` : `${money(p.price_cents)} / month`}
              </span>
              {copy && <span className="mt-0.5 block text-[13px] font-medium text-ink-2">{copy.tag}</span>}
            </span>
            <span className="text-right">
              <span className="block text-[24px] font-bold tabular-nums tracking-[-0.03em]">{perDay}</span>
              <span className="block text-[12px] text-muted">/ day</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Paywall({
  plans,
  answers,
  subject,
  onContinue,
  busy,
  note,
  defaultPlanName,
  defaultPeriod,
}: {
  plans: KwopPlan[];
  answers?: Answers;
  subject?: string;
  onContinue: (plan: KwopPlan, period: "month" | "year") => void;
  busy?: boolean;
  note?: string | null;
  defaultPlanName?: string | null;
  defaultPeriod?: "month" | "year";
}) {
  const recommended = useMemo(() => plans.find((p) => tierOfName(p.name) === "pro")?.id ?? plans[Math.floor(plans.length / 2)]?.id ?? null, [plans]);
  const initial = useMemo(() => {
    const want = defaultPlanName ? plans.find((p) => p.name.toLowerCase().includes(defaultPlanName.toLowerCase())) : null;
    return want?.id ?? recommended ?? plans[0]?.id;
  }, [plans, recommended, defaultPlanName]);
  const [selected, setSelected] = useState<number>(initial);
  const [period, setPeriod] = useState<"month" | "year">(defaultPeriod ?? "month");
  const [open, setOpen] = useState<number | null>(null);
  const hasYearly = plans.some((p) => p.yearly);
  const plan = plans.find((p) => p.id === selected) ?? plans[0];
  const tier = tierOfName(plan?.name);
  const copy = tier !== "free" ? PLAN_COPY[tier] : null;
  const btnRef = useRef<HTMLButtonElement>(null);
  const [btnVisible, setBtnVisible] = useState(true);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBtnVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!plan) return null;
  const yearly = period === "year" && plan.yearly;
  const due = yearly ? money(plan.yearly!.price_cents) : money(plan.price_cents);
  const cont = () => onContinue(plan, yearly ? "year" : "month");
  const continueBtn = (r?: React.Ref<HTMLButtonElement>) => (
    <button
      ref={r}
      onClick={cont}
      disabled={busy}
      data-testid="paywall-continue"
      className="cta flex h-[60px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[17px] font-semibold text-paper disabled:opacity-70"
    >
      {busy && <Loader2 className="h-5 w-5 animate-spin" />}
      Continue with {shortName(plan.name)}
    </button>
  );

  return (
    <div className="px-5 pb-28 pt-16 sm:px-7 sm:pb-8" data-testid="paywall">
      <h2 className="text-[30px] font-bold leading-[1.05] tracking-[-0.04em]">
        Your <span className="hl">solution</span> is ready.
      </h2>
      <p className="mt-2 text-[15.5px] text-ink-2" data-testid="personal-line">
        {personalLine(answers, subject)}
      </p>
      {note && <p className="mt-4 rounded-2xl bg-hl/30 px-4 py-3 text-[14.5px] font-medium">{note}</p>}

      <div className="mt-8 flex items-center justify-between">
        <p className="text-[17px] font-bold">Choose your plan.</p>
        {hasYearly && (
          <div className="flex rounded-full bg-paper-2 p-1 text-[13px] font-semibold ring-1 ring-rule">
            {(["month", "year"] as const).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={cn("rounded-full px-3 py-1.5 transition", period === p ? "bg-card shadow-sm" : "text-muted")}>
                {p === "month" ? "Monthly" : "Yearly −20%"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-5">
        <PlanRows plans={plans} period={period} selected={selected} setSelected={setSelected} recommended={recommended} />
      </div>

      <div className="mt-6">
        {continueBtn(btnRef)}
        <p className="mt-2.5 text-center text-[13px] text-muted">
          {due} due today, then every {yearly ? "year" : "month"} · Cancel anytime
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[13px] text-muted">
        <ShieldCheck className="h-4 w-4 text-ok" /> Secure payment, processed by Whop
        <span className="inline-flex items-center gap-1 rounded-md bg-card px-2 py-0.5 text-[12px] font-semibold text-ink ring-1 ring-rule">Whop</span>
        <span className="inline-flex items-center gap-1 rounded-md bg-card px-2 py-0.5 text-[12px] font-semibold text-ink ring-1 ring-rule">
          <CreditCard className="h-3.5 w-3.5" /> Card
        </span>
      </div>

      {copy && (
        <div className="mt-8 rounded-[20px] border border-rule bg-card p-5">
          <p className="text-[16px] font-bold">What you unlock with {shortName(plan.name)}</p>
          <ul className="mt-3 space-y-2.5">
            {copy.unlock.map((u) => (
              <li key={u} className="flex items-start gap-2.5 text-[15px]">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok/10 text-ok">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                {u}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 divide-y divide-rule rounded-[20px] border border-rule bg-card">
        {FAQ.map((f, i) => (
          <div key={f.q}>
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-[15px] font-semibold">
              {f.q}
              <ChevronDown className={cn("h-4 w-4 shrink-0 transition", open === i && "rotate-180")} />
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-5 pb-4 text-[14.5px] text-ink-2">
                  {f.a}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <p className="text-[17px] font-bold">Pick up where you left off</p>
        <div className="mt-4">
          <PlanRows plans={plans} period={period} selected={selected} setSelected={setSelected} recommended={recommended} />
        </div>
        <div className="mt-5">
          {continueBtn()}
        </div>
      </div>

      <p className="mt-6 text-center text-[12px] leading-relaxed text-muted">
        Renews automatically until canceled. Prices in USD. Taxes may apply.
      </p>

      <AnimatePresence>
        {!btnVisible && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="sticky bottom-3 z-10 mt-4 sm:bottom-4"
          >
            <div className="rounded-full bg-paper/80 p-1 backdrop-blur">
              {continueBtn()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
