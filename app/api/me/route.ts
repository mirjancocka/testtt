import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  // ?fresh=1: ask Kwop again (the store app comes back after paying in the browser)
  const me = await getMe({ fresh: new URL(req.url).searchParams.get("fresh") === "1" });
  if (!me) return NextResponse.json({ email: null }, { status: 401 });
  const { data } = await supabaseAdmin().from("profiles").select("answers").eq("id", me.id).maybeSingle();
  return NextResponse.json({
    email: me.email,
    tier: me.tier,
    planId: me.plan.plan?.id ?? null,
    planName: me.plan.plan?.name ?? null,
    answers: data?.answers ?? {},
  });
}
