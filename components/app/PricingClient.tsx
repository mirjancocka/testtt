"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Paywall } from "@/components/funnel/Paywall";
import { CheckoutPanel } from "@/components/funnel/Checkout";
import { UnlockFilm } from "@/components/funnel/UnlockFilm";
import { Sheet } from "@/components/ui/Sheet";
import { shortName, type Answers, type KwopPlan } from "@/components/funnel/types";

export function PricingClient({ answers, subject, currentPlanId, intended }: { answers: Answers; subject?: string; currentPlanId: number | null; intended: string | null }) {
  const router = useRouter();
  const [plans, setPlans] = useState<KwopPlan[] | null>(null);
  const [err, setErr] = useState(false);
  const [choice, setChoice] = useState<{ plan: KwopPlan; period: "month" | "year" } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [film, setFilm] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/plans")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setPlans(d.plans))
      .catch(() => setErr(true));
    fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "paywall_view" }) }).catch(() => null);
  }, []);

  async function paid(ref: string) {
    setChoice(null);
    const r = await fetch("/api/checkout/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref }) }).catch(() => null);
    const d = r?.ok ? await r.json() : null;
    setFilm(d?.plan?.name ? shortName(d.plan.name) : "your plan");
  }

  const available = plans?.filter((p) => p.id !== currentPlanId) ?? [];
  const current = plans?.find((p) => p.id === currentPlanId);

  return (
    <div className="mx-auto max-w-[520px]">
      {current && (
        <p className="mb-2 rounded-[14px] bg-paper-2 px-4 py-3 text-[14.5px]">
          You&apos;re on <b>{shortName(current.name)}</b>. Pick another plan to switch: your current one stops at the end of its period, never two plans billed.
        </p>
      )}
      {err ? (
        <div className="rounded-[22px] border border-rule bg-card p-8 text-center">
          <p className="font-semibold">Plans didn&apos;t load.</p>
          <button onClick={() => location.reload()} className="mt-4 h-11 rounded-full bg-ink px-5 font-semibold text-paper">
            Try again
          </button>
        </div>
      ) : !plans ? (
        <div className="space-y-3 pt-16">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-[18px] bg-paper-2" />
          ))}
        </div>
      ) : (
        <div className="-mx-5 sm:mx-0">
          <Paywall plans={available} answers={answers} subject={subject} note={note} defaultPlanName={intended} onContinue={(plan, period) => setChoice({ plan, period })} />
        </div>
      )}
      <Sheet open={!!choice} onClose={() => setChoice(null)} label="Checkout" width={500} testId="checkout-sheet">
        {choice && (
          <CheckoutPanel
            plan={choice.plan}
            period={choice.period}
            onPaid={paid}
            onPaymentsOff={() => {
              setChoice(null);
              setNote("Payments open in a moment. Your solution is saved.");
            }}
          />
        )}
      </Sheet>
      {film && (
        <UnlockFilm
          planName={film}
          onDone={() => {
            router.push("/solve");
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
