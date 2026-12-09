"use client";
import { Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { money, shortName, type KwopPlan } from "./types";

type WhopCheckout = { create: (n: string) => { mount: (sel: string) => void }; destroy?: () => void };
declare global {
  interface Window {
    WhopElements?: () => { checkout: { create: (o: unknown) => WhopCheckout } };
  }
}

let scriptPromise: Promise<void> | null = null;
function loadWhop() {
  if (window.WhopElements) return Promise.resolve();
  if (!scriptPromise)
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.whop.com/elements/amber/elements.js";
      s.setAttribute("data-whop-elements", "");
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error("whop script"));
      };
      document.head.appendChild(s);
    });
  return scriptPromise;
}

// The checkout inside the page: Whop embedded in a sheet over the paywall.
export function CheckoutPanel({
  plan,
  period,
  onPaid,
  onPaymentsOff,
}: {
  plan: KwopPlan;
  period: "month" | "year";
  onPaid: (ref: string) => void;
  onPaymentsOff: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ck = useRef<WhopCheckout | null>(null);
  const yearly = period === "year" && plan.yearly;

  useEffect(() => {
    let alive = true;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.id, period }),
      }).catch(() => null);
      if (!alive) return;
      if (!r) return setError("You look offline. Check your connection and try again.");
      if (r.status === 409) return onPaymentsOff();
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return setError(d.error || "The checkout didn't open. Try again.");
      const { embed, ref, fallback_url } = d as { embed: string | null; ref: string; fallback_url: string | null };
      try {
        sessionStorage.setItem("ss_ref", ref);
      } catch {}
      if (!embed) {
        if (fallback_url) window.location.href = fallback_url;
        else setError("The checkout didn't open. Try again.");
        return;
      }
      try {
        await loadWhop();
      } catch {
        if (fallback_url) window.location.href = fallback_url;
        return;
      }
      if (!alive || !window.WhopElements) return;
      const dark = document.documentElement.classList.contains("dark");
      const show = () => alive && setReady(true);
      ck.current = window.WhopElements().checkout.create({
        checkoutConfiguration: embed,
        returnUrl: `${location.origin}/dashboard?paid=1&ref=${encodeURIComponent(ref)}`,
        appearance: { theme: { appearance: dark ? "dark" : "light" } },
        onLoadingChange: (st: unknown) => {
          const loading = st && typeof st === "object" ? (st as { loading?: boolean }).loading : st;
          if (loading === false) show();
        },
        onComplete: (res: { result?: string } | undefined) => {
          if (res && res.result === "payment") onPaid(ref);
        },
      });
      ck.current.create("checkout").mount("#whop-checkout");
      showTimer = setTimeout(() => {
        if (document.querySelector("#whop-checkout iframe")) show();
      }, 2000);
      fallbackTimer = setTimeout(() => {
        if (!document.querySelector("#whop-checkout iframe") && fallback_url && alive) window.location.href = fallback_url;
      }, 15000);
    })();
    return () => {
      alive = false;
      clearTimeout(fallbackTimer);
      clearTimeout(showTimer);
      try {
        ck.current?.destroy?.();
      } catch {}
      ck.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.id, period]);

  return (
    <div className="px-5 pb-6 pt-14 sm:px-7" data-testid="checkout">
      <p className="text-[20px] font-bold tracking-[-0.02em]">
        Snapsolve {shortName(plan.name)} · {yearly ? `${money(plan.yearly!.price_cents)} / year` : `${money(plan.price_cents)} / month`}
      </p>
      <p className="text-[14px] text-muted">{yearly ? plan.yearly!.per_day : plan.per_day} a day · Cancel anytime</p>
      <div className="relative mt-5 min-h-[420px] rounded-[18px] bg-card ring-1 ring-rule">
        {!ready && !error && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 text-[15px] text-muted" data-testid="checkout-loading">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading secure checkout…
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-[15px]">{error}</p>
            <button onClick={() => location.reload()} className="h-11 rounded-full bg-ink px-5 font-semibold text-paper">
              Try again
            </button>
          </div>
        )}
        <div id="whop-checkout" className="relative min-h-[420px] p-1" style={{ opacity: ready ? 1 : 0, transition: "opacity .3s" }} />
      </div>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[13px] text-muted">
        <ShieldCheck className="h-4 w-4 text-ok" /> Secure payment by Whop · Cancel in 1 click
      </p>
    </div>
  );
}
