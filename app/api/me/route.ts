import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  const me = await getMe();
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
