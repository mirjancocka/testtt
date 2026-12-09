"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Lock, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { LogoMark } from "@/components/ui/Logo";
import { PLAN_COPY } from "@/lib/quotas";
import { AFTER_TRY } from "./questions";
import { Solving } from "./Solving";
import { shrink, Uploader } from "./Uploader";
// Everything after the first photo loads on demand: the hero ships light.
const SolutionView = dynamic(() => import("./SolutionView").then((m) => m.SolutionView));
const PracticeView = dynamic(() => import("@/components/app/PracticeView").then((m) => m.PracticeView));
const AuthForm = dynamic(() => import("./AuthForm").then((m) => m.AuthForm));
const CheckoutPanel = dynamic(() => import("./Checkout").then((m) => m.CheckoutPanel));
const Paywall = dynamic(() => import("./Paywall").then((m) => m.Paywall));
const Quiz = dynamic(() => import("./Quiz").then((m) => m.Quiz));
const UnlockFilm = dynamic(() => import("./UnlockFilm").then((m) => m.UnlockFilm));

import { checkoutInBrowser, haptic, isNative, nativePhoto, onResume } from "@/lib/native";
import { shortName, tierOfName, type Answers, type KwopPlan, type SolveView, type Tier, type Viewer } from "./types";

type Overlay = null | "signup" | "quiz" | "paywall" | "checkout" | "upgrade";

export const UNLOCK = "Show me every step";

function event(type: string, detail?: string) {
  fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, detail }), keepalive: true }).catch(() => null);
}

export function TryFlow({
  viewer: initialViewer,
  initial,
  answers: initialAnswers,
  variant = "hero",
  onChange,
  autoPaywall,
}: {
  viewer: Viewer;
  initial?: SolveView | null;
  answers?: Answers;
  variant?: "hero" | "app";
  onChange?: () => void;
  autoPaywall?: boolean;
}) {
  const [viewer, setViewer] = useState<Viewer>(initialViewer);
  const [answers, setAnswers] = useState<Answers>(initialAnswers ?? {});
  const [phase, setPhase] = useState<"idle" | "solving" | "result">(initial ? "result" : "idle");
  const [view, setView] = useState<SolveView | null>(initial ?? null);
  const [image, setImage] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [error, setError] = useState<{ text: string; quota?: string; next?: Tier | null } | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [plans, setPlans] = useState<KwopPlan[] | null>(null);
  const [choice, setChoice] = useState<{ plan: KwopPlan; period: "month" | "year" } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [film, setFilm] = useState<string | null>(null);
  const [unblur, setUnblur] = useState(0);
  const [busy, setBusy] = useState<"simpler" | "practice" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [practice, setPractice] = useState<{ id: string; problem: { problem: string; hint: string; answer: string; steps: { title: string; explanation: string; math?: string }[] } } | null>(null);
  const [upgradeTo, setUpgradeTo] = useState<Tier | null>(null);
  const pending = useRef<{ result: SolveView | null; err: typeof error }>({ result: null, err: null });
  const top = useRef<HTMLDivElement>(null);

  const loadPlans = useCallback(async () => {
    if (plans) return plans;
    const r = await fetch("/api/plans").catch(() => null);
    const d = r?.ok ? await r.json() : null;
    if (d?.plans) setPlans(d.plans);
    return (d?.plans as KwopPlan[]) ?? null;
  }, [plans]);

  // Returning visitor without account: their last try waits for them.
  useEffect(() => {
    if (initial || variant !== "hero") return;
    let id: string | null = null;
    try {
      id = localStorage.getItem("ss_last");
    } catch {}
    if (!id) return;
    fetch(`/api/solve/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => {
        if (v) {
          setView(v);
          setPhase("result");
        }
      })
      .catch(() => null);
  }, [initial, variant]);

  useEffect(() => {
    // setPlans runs after the fetch resolves, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (phase === "result") loadPlans();
  }, [phase, loadPlans]);

  useEffect(() => {
    if (autoPaywall && view && !view.unlocked && viewer) openPaywall();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  async function run(body: FormData, preview: string | null) {
    setError(null);
    setImage(preview);
    setSolved(false);
    setPhase("solving");
    setPractice(null);
    pending.current = { result: null, err: null };
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const t0 = Date.now();
    const call = async () => {
      // never leave the student waiting more than ~65 s
      const r = await fetch("/api/solve", { method: "POST", body, signal: AbortSignal.timeout(65000) });
      const d = await r.json().catch(() => ({}));
      return { r, d };
    };
    let res: { r: Response; d: Record<string, unknown> } | null = null;
    try {
      res = await call();
      // one quick retry only when the first "busy" came back fast
      if (res.r.status === 503 && Date.now() - t0 < 15000) res = await call();
    } catch {}
    const wait = Math.max(0, 3200 - (Date.now() - t0)); // at least ~3 s of visible work
    await new Promise((r) => setTimeout(r, wait));
    if (!res) {
      pending.current.err = { text: typeof navigator !== "undefined" && !navigator.onLine ? "You look offline. Check your connection and try again." : "That took longer than usual. Try again: it is usually ready in 10 seconds." };
      setPhase("idle");
      setError(pending.current.err);
      return;
    }
    if (!res.r.ok) {
      const d = res.d as { error?: string; quota?: string; next?: Tier };
      setPhase("idle");
      setError({ text: d.error || "Something went wrong. Try again.", quota: d.quota, next: d.next ?? null });
      return;
    }
    pending.current.result = res.d as unknown as SolveView;
    if (preview && !(res.d as unknown as SolveView).imageUrl) (res.d as unknown as SolveView).imageUrl = preview;
    setSolved(true);
  }

  function finished() {
    const v = pending.current.result;
    if (!v) return;
    setView(v);
    setPhase("result");
    try {
      localStorage.setItem("ss_last", v.id);
    } catch {}
    event("onboarding_done");
    onChange?.();
  }

  async function onFile(f: File) {
    const blob = await shrink(f);
    const fd = new FormData();
    fd.append("image", blob, f.name.replace(/\.\w+$/, "") + (blob.type === "image/jpeg" ? ".jpg" : ""));
    run(fd, URL.createObjectURL(blob));
  }
  function onExample(id: string) {
    const fd = new FormData();
    fd.append("example", id);
    run(fd, `/examples/${id}.jpg`);
  }

  async function openPaywall() {
    setNote(null);
    await loadPlans();
    setOverlay("paywall");
    event("paywall_view");
  }

  function unlockTap() {
    if (!viewer) return setOverlay("signup");
    if (!answers.need) return setOverlay("quiz");
    openPaywall();
  }

  async function afterAuth(isNew: boolean) {
    // the session cookie is set: reload who we are (plan) and the solution
    const me = await fetch("/api/me").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const v: Viewer = me?.email ? { email: me.email, tier: me.tier, planId: me.planId ?? null } : { email: "", tier: "free", planId: null };
    setViewer(v);
    if (me?.answers) setAnswers(me.answers);
    if (view) {
      const fresh = await fetch(`/api/solve/${view.id}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (fresh) setView(fresh);
      if (fresh?.unlocked) {
        setOverlay(null);
        return;
      }
    }
    if (v.tier !== "free") return setOverlay(null);
    if (isNew || !me?.answers?.need) setOverlay("quiz");
    else openPaywall();
  }

  async function saveAnswer(key: string, value: string | string[]) {
    setAnswers((a) => ({ ...a, [key]: value }));
    fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [key]: value }) }).catch(() => null);
  }

  // Website: Whop checkout embedded in a sheet. Store app: the website opens in the
  // browser, logged in, on the plans page; when the app comes back we re-check the plan.
  async function openCheckout(plan: KwopPlan, period: "month" | "year") {
    if (isNative() && (await checkoutInBrowser(shortName(plan.name), period))) {
      setOverlay(null);
      return;
    }
    setChoice({ plan, period });
    setOverlay("checkout");
  }

  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    let off: (() => void) | undefined;
    onResume(async () => {
      const me = await fetch("/api/me?fresh=1").then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (!me?.email || me.tier === "free") return;
      setViewer({ email: me.email, tier: me.tier, planId: me.planId ?? null });
      const v = viewRef.current;
      if (v && !v.unlocked) {
        haptic("success");
        setFilm(me.planName ? shortName(me.planName) : "your plan");
      }
    }).then((f) => (off = f));
    return () => off?.();
  }, []);

  async function paid(ref: string) {
    setOverlay(null);
    const r = await fetch("/api/checkout/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref }) }).catch(() => null);
    const d = r?.ok ? await r.json() : null;
    const name = d?.plan?.name ? shortName(d.plan.name) : choice ? shortName(choice.plan.name) : "your plan";
    if (d?.paid) setViewer((v) => (v ? { ...v, tier: d.tier, planId: d.plan?.id ?? null } : v));
    setFilm(name);
  }

  async function filmDone() {
    setFilm(null);
    if (view) {
      const fresh = await fetch(`/api/solve/${view.id}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (fresh) {
        setView(fresh);
        setUnblur((n) => n + 1);
      }
    }
    onChange?.();
  }

  async function simpler() {
    if (!view) return;
    setBusy("simpler");
    const r = await fetch(`/api/solve/${view.id}/simpler`, { method: "POST" }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(null);
    if (r?.ok) {
      setView(d);
      setUnblur((n) => n + 1);
    } else if (r?.status === 402) showUpgrade(d.next, d.error);
    else setToast(d.error || "Snapsolve is busy for a moment. Try again.");
  }

  async function doPractice() {
    if (!view) return;
    setBusy("practice");
    const r = await fetch(`/api/solve/${view.id}/practice`, { method: "POST" }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(null);
    if (r?.ok) setPractice(d);
    else if (r?.status === 402) showUpgrade(d.next, d.error);
    else setToast(d.error || "Snapsolve is busy for a moment. Try again.");
  }

  async function showUpgrade(next: Tier | null | undefined, msg?: string) {
    await loadPlans();
    if (!next) return setToast(msg || "You reached this month's limit.");
    setNote(msg ?? null);
    setUpgradeTo(next);
    setOverlay("upgrade");
  }

  async function share() {
    if (!view) return;
    const url = `${location.origin}/p/${view.id}`;
    try {
      if (navigator.share) await navigator.share({ title: `Snapsolve: ${view.title}`, text: "I did my homework in 10 minutes with Snapsolve.", url });
      else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied.");
      }
    } catch {}
  }

  async function del() {
    if (!view || !confirm("Delete this exercise and its photo?")) return;
    await fetch(`/api/solve/${view.id}`, { method: "DELETE" });
    try {
      localStorage.removeItem("ss_last");
    } catch {}
    setView(null);
    setPhase("idle");
    onChange?.();
  }

  const locked = phase === "result" && view && !view.unlocked && view.readable;
  const cheapest = plans?.find((p) => tierOfName(p.name) === "pro") ?? plans?.[0];
  const upgradePlan = upgradeTo ? plans?.find((p) => tierOfName(p.name) === upgradeTo) : null;

  return (
    <div ref={top} className="scroll-mt-28">
      <AnimatePresence mode="wait">
        {phase === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {error && (
              <div className="mb-4 rounded-2xl border border-rule bg-card p-4 text-center" data-testid="solve-error">
                <p className="text-[15px] font-semibold">{error.text}</p>
                {error.quota === "free" ? (
                  <button onClick={() => (viewer ? openPaywall() : setOverlay("signup"))} className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-semibold text-paper">
                    Get more solves <ArrowUpRight className="h-4 w-4" />
                  </button>
                ) : error.quota === "solve" ? (
                  <button onClick={() => showUpgrade(error.next, error.text)} className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-semibold text-paper">
                    See what&apos;s next <ArrowUpRight className="h-4 w-4" />
                  </button>
                ) : (
                  <p className="mt-1 text-[14px] text-muted">Your photo wasn&apos;t lost: pick it again to retry.</p>
                )}
              </div>
            )}
            <Uploader onFile={onFile} onExample={onExample} compact={variant === "app"} />
          </motion.div>
        )}
        {phase === "solving" && (
          <motion.div key="solving" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-[22px] border border-rule bg-card p-4 sm:p-6">
            <Solving image={image} done={solved} onFinished={finished} />
          </motion.div>
        )}
        {phase === "result" && view && (
          <motion.div key={`r-${view.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <SolutionView
              view={view}
              answers={answers}
              onUnlock={unlockTap}
              unlockLabel={UNLOCK}
              onSimpler={simpler}
              onPractice={doPractice}
              practiceLocked={viewer?.tier === "basic"}
              onShare={share}
              onDelete={viewer ? del : undefined}
              onAgain={() => setPhase("idle")}
              busy={busy}
              unblurKey={unblur}
            />
            {practice && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                <PracticeView p={practice.problem} />
              </motion.div>
            )}
            <div className="mt-4 flex justify-center">
              <button onClick={() => setPhase("idle")} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-muted transition hover:text-ink" data-testid="new-photo">
                <RotateCcw className="h-4 w-4" /> Solve another exercise
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky bar after closing the paywall */}
      {locked && overlay === null && viewer && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:hidden" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
          <button onClick={openPaywall} data-testid="sticky-unlock" className="cta flex h-[58px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[16px] font-semibold text-paper">
            <Lock className="h-4 w-4" /> {UNLOCK}
            {cheapest ? <span className="text-paper/60"> · {cheapest.per_day} / day</span> : null}
          </button>
        </div>
      )}

      {/* Sign-up sheet */}
      <Sheet open={overlay === "signup"} onClose={() => setOverlay(null)} label="Save your solution" testId="signup-sheet">
        <div className="px-6 pb-7 pt-14 sm:px-8">
          <LogoMark />
          <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.03em]">Save your solution</h2>
          <p className="mt-1.5 text-[15px] text-muted">Free account, 30 seconds. Your steps wait right here.</p>
          <div className="mt-6">
            <AuthForm mode="signup" next="/solve" onDone={afterAuth} />
          </div>
        </div>
      </Sheet>

      {/* 2 questions that make it theirs */}
      <Sheet open={overlay === "quiz"} onClose={() => openPaywall()} label="Make it yours" mode="full" width={520} testId="quiz-sheet">
        <div className="px-6 pb-8 pt-16 sm:px-8">
          <Quiz
            questions={AFTER_TRY}
            intro="To make it yours"
            onAnswer={saveAnswer}
            onDone={() => openPaywall()}
          />
        </div>
      </Sheet>

      {/* Paywall */}
      <Sheet open={overlay === "paywall"} onClose={() => setOverlay(null)} label="Your solution is ready" mode="full" width={480} testId="paywall-sheet">
        {plans && plans.length > 0 ? (
          <Paywall
            plans={plans}
            answers={answers}
            subject={view?.subject}
            note={note}
            onContinue={(plan, period) => openCheckout(plan, period)}
          />
        ) : (
          <div className="grid h-[60vh] place-items-center px-6 text-center text-[15px] text-muted">Plans are loading. Try again in a moment.</div>
        )}
      </Sheet>

      {/* Upgrade sheet: the next plan only */}
      <Sheet open={overlay === "upgrade"} onClose={() => setOverlay(null)} label="Upgrade" testId="upgrade-sheet">
        {upgradePlan && upgradeTo && upgradeTo !== "free" && (
          <div className="px-6 pb-7 pt-14 sm:px-8">
            {note && <p className="text-[15px] text-muted">{note}</p>}
            <h2 className="mt-1 text-[26px] font-bold tracking-[-0.03em]">Go {shortName(upgradePlan.name)}</h2>
            <ul className="mt-4 space-y-2">
              {PLAN_COPY[upgradeTo].adds.slice(0, 3).map((a) => (
                <li key={a} className="flex gap-2 text-[15px]">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-indigo" /> {a}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[32px] font-bold tracking-[-0.03em]">
              {upgradePlan.per_day} <span className="text-[15px] font-medium text-muted">/ day</span>
            </p>
            <button
              onClick={() => openCheckout(upgradePlan, "month")}
              className="cta mt-4 flex h-[58px] w-full items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-paper"
            >
              Continue with {shortName(upgradePlan.name)}
            </button>
          </div>
        )}
      </Sheet>

      {/* Checkout inside the page */}
      <Sheet open={overlay === "checkout"} onClose={() => setOverlay(upgradeTo ? "upgrade" : "paywall")} label="Checkout" width={500} z={60} testId="checkout-sheet">
        {choice && (
          <CheckoutPanel
            plan={choice.plan}
            period={choice.period}
            onPaid={paid}
            onPaymentsOff={() => {
              setNote("Payments open in a moment. Your solution is saved.");
              setOverlay("paywall");
            }}
          />
        )}
      </Sheet>

      {film && <UnlockFilm planName={film} onDone={filmDone} />}

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-paper shadow-lg sm:bottom-8">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

