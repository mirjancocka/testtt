import "server-only";
import { supabaseServer } from "./supabase/server";
import { getPlan, type PlanState } from "./kwop";
import { tierOf, type Tier } from "./quotas";

export type Me = { id: string; email: string; plan: PlanState; tier: Tier };

export async function getUser() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

export async function getMe(opts: { fresh?: boolean } = {}): Promise<Me | null> {
  const user = await getUser();
  if (!user) return null;
  const plan = await getPlan(user.email, opts);
  return { id: user.id, email: user.email ?? "", plan, tier: plan.paid ? tierOf(plan.plan?.name) : "free" };
}
