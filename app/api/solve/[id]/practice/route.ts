import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { loadOwned } from "@/lib/solves";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { makePractice, type Profile } from "@/lib/ai";
import { LIMITS, NEXT_TIER, periodKey } from "@/lib/quotas";
import { track } from "@/lib/kwop";

export const maxDuration = 60;

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const limit = LIMITS[me.tier].practice;
  if (limit === 0)
    return NextResponse.json({ error: "Practice comes with Pro.", next: NEXT_TIER[me.tier] ?? "pro", locked: true }, { status: 402 });
  const row = await loadOwned(id, me.id, null);
  if (!row?.result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const db = supabaseAdmin();
  const { data: n } = await db.rpc("bump_usage", { p_user: me.id, p_period: periodKey(), p_kind: "practice", p_limit: limit });
  if (n === -1)
    return NextResponse.json({ error: `You used your ${limit} practice exercises this month.`, next: NEXT_TIER[me.tier] }, { status: 402 });
  const { data: p } = await db.from("profiles").select("answers").eq("id", me.id).maybeSingle();
  try {
    const problem = await makePractice(row.result, (p?.answers as Profile) ?? undefined);
    const ins = await db
      .from("practice")
      .insert({ user_id: me.id, solve_id: row.id, subject: row.subject, problem })
      .select("id, subject, created_at, problem")
      .single();
    track("feature_used", me.email, "practice");
    return NextResponse.json(ins.data);
  } catch (e) {
    console.error("[practice]", e);
    return NextResponse.json({ error: "Snapsolve is busy for a moment. Try again." }, { status: 503 });
  }
}
