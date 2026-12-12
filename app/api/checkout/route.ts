import { NextResponse } from "next/server";
import { z } from "zod";
import { getMe } from "@/lib/session";
import { kwopK } from "@/lib/device";
import { createCheckout, getPlans } from "@/lib/kwop";
import { supabaseAdmin } from "@/lib/supabase/admin";

const Body = z.object({ plan: z.number().int().positive(), period: z.enum(["month", "year"]) });

export async function POST(req: Request) {
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  const { plans } = await getPlans();
  const plan = plans.find((p) => p.id === parsed.data.plan);
  if (!plan) return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  if (parsed.data.period === "year" && !plan.yearly) return NextResponse.json({ error: "No yearly price" }, { status: 400 });

  const { data: prof } = await supabaseAdmin().from("profiles").select("kwop_k").eq("id", me.id).maybeSingle();
  const k = (prof?.kwop_k as string | null) ?? (await kwopK());
  const r = await createCheckout({ plan: plan.id, period: parsed.data.period, email: me.email, k });
  if (r.status === 409) return NextResponse.json({ error: "payments_off" }, { status: 409 });
  if (r.status >= 400) {
    console.error("[checkout]", r.status, r.data);
    return NextResponse.json({ error: "The checkout didn't open. Try again." }, { status: 502 });
  }
  return NextResponse.json({ embed: r.data.embed ?? null, ref: r.data.ref, fallback_url: r.data.fallback_url ?? null });
}
