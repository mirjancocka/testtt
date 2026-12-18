"use client";
import { AnimatePresence, m } from "framer-motion";
import { Check, ExternalLink, Globe, Loader2, LogOut, Moon, Sun, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/utils";
import type { Answers } from "@/components/funnel/types";

type Usage = { solve: { used: number; limit: number }; simpler: { used: number; limit: number }; practice: { used: number; limit: number } };

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[22px] border border-rule bg-card p-5 sm:p-6">
      <p className="label">[ {title} ]</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Choice({ value, options, onChange }: { value?: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, l]) => (
        <button key={v} onClick={() => onChange(v)} className={cn("inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold transition", value === v ? "border-ink bg-ink text-paper" : "border-rule hover:border-ink/30")}>
          {value === v && <Check className="h-3.5 w-3.5" />}
          {l}
        </button>
      ))}
    </div>
  );
}

export function AccountClient({ email, plan, status, until, answers: a0, usage }: { email: string; plan: string | null; status: string | null; until: string | null; answers: Answers; usage: Usage }) {
  const [answers, setAnswers] = useState<Answers>(a0);
  const [dark, setDark] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; url?: string | null } | null>(null);

  // Reads the theme class set before hydration (external DOM state).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  function save(patch: Partial<Answers>) {
    setAnswers({ ...answers, ...patch });
    fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) }).catch(() => null);
  }
  function theme(d: boolean) {
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    try {
      localStorage.setItem("ss_theme", d ? "dark" : "light");
    } catch {}
  }
  async function cancel() {
    setBusy(true);
    const r = await fetch("/api/billing/cancel", { method: "POST" }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    setCancelOpen(false);
    setMsg({ text: d.message || "We couldn't reach billing. Try again in a minute.", url: d.manage_url });
  }
  async function del() {
    setBusy(true);
    const r = await fetch("/api/account/delete", { method: "POST" }).catch(() => null);
    if (r?.ok) {
      try {
        localStorage.clear();
      } catch {}
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload on purpose: fresh session cookies
      window.location.href = "/";
    } else {
      setBusy(false);
      setMsg({ text: "We couldn't delete your account. Try again." });
    }
  }
  async function signOut() {
    await supabaseBrowser().auth.signOut();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload on purpose: fresh session cookies
    window.location.href = "/";
  }

  const renew = until ? new Date(until).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : null;

  return (
    <div>
      <p className="label">[ Account ]</p>
      <h1 className="mt-2 text-[32px] font-bold tracking-[-0.04em] sm:text-[40px]">Your account</h1>
      <div className="mt-8 space-y-4">
        <Card title="Profile">
          <p className="text-[13px] text-muted">Email</p>
          <p className="text-[16px] font-semibold" data-testid="account-email">{email}</p>
        </Card>

        <Card title="Plan and billing">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[22px] font-bold tracking-[-0.02em]" data-testid="account-plan">{plan ?? "Free"}</p>
              <p className="text-[14px] text-muted">
                {plan ? (status === "canceled" || status === "cancelled" ? `Ends on ${renew ?? "the end of your period"}` : renew ? `Renews on ${renew}` : "Active") : "3 free solves a day, first step only"}
              </p>
            </div>
            <Link href="/pricing" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[15px] font-semibold text-paper">
              {plan ? "Change plan" : "See plans"}
            </Link>
          </div>
          {plan && (
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["Solves", usage.solve],
                  ["Explain again", usage.simpler],
                  ["Practice", usage.practice],
                ] as const
              ).map(([l, u]) => (
                <div key={l} className="rounded-[14px] bg-paper-2 p-3">
                  <p className="text-[13px] text-muted">{l} this month</p>
                  <p className="text-[17px] font-bold tabular-nums">{u.limit ? `${u.used} / ${u.limit}` : "Not in your plan"}</p>
                </div>
              ))}
            </div>
          )}
          {msg && (
            <p className="mt-4 rounded-[14px] bg-hl/30 px-4 py-3 text-[14.5px]">
              {msg.text}{" "}
              {msg.url && (
                <a href={msg.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold underline">
                  Manage billing <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </p>
          )}
          {plan && status !== "canceled" && status !== "cancelled" && (
            <button onClick={() => setCancelOpen(true)} className="mt-4 text-[14px] font-semibold text-muted underline-offset-2 hover:text-ink hover:underline" data-testid="cancel-sub">
              Cancel my subscription
            </button>
          )}
        </Card>

        <Card title="Explanations">
          <p className="mb-2 text-[14px] font-semibold">Grade</p>
          <Choice value={answers.grade} onChange={(v) => save({ grade: v })} options={[["middle school", "Middle school"], ["9th or 10th grade", "9th–10th"], ["11th or 12th grade", "11th–12th"], ["college", "College"]]} />
          <p className="mb-2 mt-5 text-[14px] font-semibold">Style</p>
          <Choice value={answers.style} onChange={(v) => save({ style: v as Answers["style"] })} options={[["short", "Short"], ["detailed", "Detailed"]]} />
          <p className="mb-2 mt-5 text-[14px] font-semibold">Focus</p>
          <Choice value={answers.need} onChange={(v) => save({ need: v as Answers["need"] })} options={[["understand", "Understand"], ["check", "Check my answer"], ["test", "Test prep"]]} />
        </Card>

        <Card title="App">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[15px] font-semibold">{dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} Appearance</span>
            <Choice value={dark ? "dark" : "light"} onChange={(v) => theme(v === "dark")} options={[["light", "Light"], ["dark", "Dark"]]} />
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-rule pt-4">
            <span className="inline-flex items-center gap-2 text-[15px] font-semibold">
              <Globe className="h-4 w-4" /> Language
            </span>
            <span className="text-[15px] text-muted">English (US)</span>
          </div>
        </Card>

        <div className="flex flex-wrap gap-3 pt-2">
          <button onClick={signOut} className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-rule bg-card px-4 text-[15px] font-semibold">
            <LogOut className="h-4 w-4" /> Log out
          </button>
          <button onClick={() => setDeleteOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-[14px] px-4 text-[15px] font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
            <Trash2 className="h-4 w-4" /> Delete my account
          </button>
        </div>
        <p className="text-[13px] text-muted">
          <Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </div>

      <Sheet open={cancelOpen} onClose={() => setCancelOpen(false)} label="Cancel subscription">
        <div className="px-6 pb-7 pt-14">
          <h2 className="text-[24px] font-bold tracking-[-0.03em]">Cancel {plan}?</h2>
          <p className="mt-2 text-[15px] text-muted">You keep everything until {renew ?? "the end of your billing period"}. After that, you&apos;re back to 3 free solves a day.</p>
          <div className="mt-6 grid gap-2.5">
            <button onClick={cancel} disabled={busy} data-testid="cancel-confirm" className="flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink font-semibold text-paper disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Yes, cancel my subscription
            </button>
            <button onClick={() => setCancelOpen(false)} className="h-12 rounded-[14px] border border-rule font-semibold">
              Keep {plan}
            </button>
          </div>
        </div>
      </Sheet>

      <Sheet open={deleteOpen} onClose={() => setDeleteOpen(false)} label="Delete account">
        <div className="px-6 pb-7 pt-14">
          <h2 className="text-[24px] font-bold tracking-[-0.03em]">Delete your account?</h2>
          <p className="mt-2 text-[15px] text-muted">This deletes your email, answers, every exercise and photo, and practice. {plan ? "Your subscription is canceled too. " : ""}It can&apos;t be undone.</p>
          <div className="mt-6 grid gap-2.5">
            <button onClick={del} disabled={busy} className="flex h-12 items-center justify-center gap-2 rounded-[14px] bg-red-600 font-semibold text-white disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Delete everything
            </button>
            <button onClick={() => setDeleteOpen(false)} className="h-12 rounded-[14px] border border-rule font-semibold">
              Keep my account
            </button>
          </div>
        </div>
      </Sheet>
      <AnimatePresence>{busy && <m.span className="sr-only">Working…</m.span>}</AnimatePresence>
    </div>
  );
}
