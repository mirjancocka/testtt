import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { loadOwned, toView } from "@/lib/solves";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { explainSimpler, type Profile } from "@/lib/ai";
import { LIMITS, NEXT_TIER, periodKey } from "@/lib/quotas";
import { track } from "@/lib/kwop";

export const maxDuration = 60;

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  if (me.tier === "free") return NextResponse.json({ error: "Pick a plan to use Explain again.", next: "pro" }, { status: 402 });
  const row = await loadOwned(id, me.id, null);
  if (!row?.result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const db = supabaseAdmin();
  const limit = LIMITS[me.tier].simpler;
  const { data: n } = await db.rpc("bump_usage", { p_user: me.id, p_period: periodKey(), p_kind: "simpler", p_limit: limit });
  if (n === -1)
    return NextResponse.json({ error: `You used your ${limit} re-explanations this month.`, next: NEXT_TIER[me.tier] }, { status: 402 });
  const { data: p } = await db.from("profiles").select("answers").eq("id", me.id).maybeSingle();
  try {
    const steps = await explainSimpler(row.result, (p?.answers as Profile) ?? undefined);
    await db.from("solves").update({ simpler: steps }).eq("id", row.id);
    track("feature_used", me.email, "explain_again");
    return NextResponse.json(await toView({ ...row, simpler: steps }, true));
  } catch (e) {
    console.error("[simpler]", e);
    return NextResponse.json({ error: "Snapsolve is busy for a moment. Try again." }, { status: 503 });
  }
}
