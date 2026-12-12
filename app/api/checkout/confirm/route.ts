import { NextResponse } from "next/server";
import { z } from "zod";
import { getMe } from "@/lib/session";
import { cancelPlan, confirmCheckout, getPlan, track } from "@/lib/kwop";
import { tierOf } from "@/lib/quotas";

const Body = z.object({ ref: z.string().min(1).max(200), previousPlanId: z.number().int().nullable().optional() });

export async function POST(req: Request) {
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid ref" }, { status: 400 });
  const before = me.plan;
  const c = await confirmCheckout(parsed.data.ref);
  const plan = await getPlan(me.email, { fresh: true });
  // Upgrade: stop the old plan at the end of its period, never two plans billed.
  if (plan.paid && before.paid && before.plan && plan.plan && before.plan.id !== plan.plan.id) {
    cancelPlan(me.email, parsed.data.ref).catch((e) => console.error("[confirm] cancel old", e));
  }
  if (plan.paid && !before.paid) track("aha", me.email);
  return NextResponse.json({ ok: !!c.data.ok, paid: plan.paid, plan: plan.plan, tier: plan.paid ? tierOf(plan.plan?.name) : "free" });
}
