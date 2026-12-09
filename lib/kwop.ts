import { after } from "next/server";
import "server-only";

// Kwop = payments, plans and the owner's dashboard. Server only: KWOP_API is a secret.
const API = () => {
  const v = process.env.KWOP_API;
  if (!v) throw new Error("KWOP_API missing");
  return v.replace(/\/$/, "");
};

export type KwopPlan = {
  id: number;
  name: string;
  price_cents: number;
  currency: string;
  interval: string;
  per_day: string;
  yearly: { price_cents: number; per_day: string } | null;
};
export type KwopInfo = { name: string; checkout: "embedded" | "redirect" | null; plans: KwopPlan[] };
export type PlanState = { paid: boolean; plan: { id: number; name: string } | null; status?: string; until?: string | null };

let plansCache: { at: number; data: KwopInfo } | null = null;

export async function getPlans(): Promise<KwopInfo> {
  if (plansCache && Date.now() - plansCache.at < 60_000) return plansCache.data;
  try {
    const r = await fetch(API(), { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`kwop ${r.status}`);
    const d = await r.json();
    const data: KwopInfo = { name: d.name, checkout: d.checkout ?? null, plans: d.plans ?? [] };
    plansCache = { at: Date.now(), data };
    return data;
  } catch (e) {
    console.error("[kwop] getPlans", e);
    if (plansCache) return plansCache.data;
    throw e;
  }
}

const planCache = new Map<string, { at: number; data: PlanState }>();

export async function getPlan(email: string | null | undefined, opts: { fresh?: boolean } = {}): Promise<PlanState> {
  const none: PlanState = { paid: false, plan: null };
  if (!email) return none;
  const key = email.toLowerCase();
  const hit = planCache.get(key);
  if (!opts.fresh && hit && Date.now() - hit.at < 60_000) return hit.data;
  try {
    const r = await fetch(`${API()}/plan?email=${encodeURIComponent(key)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`kwop plan ${r.status}`);
    const d = await r.json();
    const data: PlanState = { paid: !!d.paid, plan: d.plan ?? null, status: d.status, until: d.until ?? null };
    planCache.set(key, { at: Date.now(), data });
    return data;
  } catch (e) {
    console.error("[kwop] getPlan", e);
    return hit?.data ?? none; // keep the last known plan
  }
}

async function post(path: string, body: unknown) {
  const r = await fetch(`${API()}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  let data: Record<string, unknown> = {};
  try {
    data = await r.json();
  } catch {}
  return { status: r.status, data };
}

export async function createCheckout(args: { plan: number; period: "month" | "year"; email: string; k?: string | null }) {
  const body: Record<string, unknown> = { plan: args.plan, period: args.period, email: args.email };
  if (args.k) body.k = args.k;
  return post("checkout", body);
}

export async function confirmCheckout(ref: string) {
  return post("confirm", { ref });
}

export async function cancelPlan(email: string, exceptRef?: string) {
  const body: Record<string, unknown> = { email };
  if (exceptRef) body.except_ref = exceptRef;
  return post("cancel", body);
}

export type KwopEvent = "signup" | "onboarding_done" | "aha" | "paywall_view" | "feature_used";

// Fire-and-forget: never blocks a page, never throws.
export function track(type: KwopEvent, email: string | null | undefined, detail?: string) {
  if (!email) return;
  const send = () => post("event", detail ? { type, email, detail } : { type, email }).catch((e) => console.error("[kwop] event", e));
  try {
    // after(): Vercel keeps the function alive until the event is sent.
    after(send);
  } catch {
    send();
  }
}
