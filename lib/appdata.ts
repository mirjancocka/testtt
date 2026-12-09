import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { LIMITS, periodKey } from "./quotas";
import { toView, type SolveRow } from "./solves";
import type { Me } from "./session";
import type { Answers } from "@/components/funnel/types";

export async function getAnswers(userId: string): Promise<Answers> {
  const { data } = await supabaseAdmin().from("profiles").select("answers").eq("id", userId).maybeSingle();
  return (data?.answers as Answers) ?? {};
}

export async function getUsage(me: Me) {
  const { data } = await supabaseAdmin().from("usage").select("kind, count").eq("user_id", me.id).eq("period", periodKey());
  const used = Object.fromEntries((data ?? []).map((r) => [r.kind, r.count])) as Record<string, number>;
  const lim = LIMITS[me.tier];
  return {
    solve: { used: used.solve ?? 0, limit: lim.solve },
    simpler: { used: used.simpler ?? 0, limit: lim.simpler },
    practice: { used: used.practice ?? 0, limit: lim.practice },
  };
}

export async function getSolveView(id: string, me: Me) {
  const { data } = await supabaseAdmin().from("solves").select("*").eq("id", id).eq("user_id", me.id).maybeSingle();
  if (!data) return null;
  return toView(data as unknown as SolveRow, me.tier !== "free");
}

export async function latestSolve(me: Me) {
  const { data } = await supabaseAdmin()
    .from("solves")
    .select("*")
    .eq("user_id", me.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  return toView(data as unknown as SolveRow, me.tier !== "free");
}
