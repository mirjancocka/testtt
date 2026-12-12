import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUser } from "@/lib/session";
import { deviceId, kwopK } from "@/lib/device";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { track } from "@/lib/kwop";

// Right after sign-up / log-in: attach this device's tries to the account, keep k, plan and utm.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { isNew?: boolean };
  const db = supabaseAdmin();
  const dev = await deviceId();
  if (dev) await db.from("solves").update({ user_id: user.id }).is("user_id", null).eq("device_id", dev);

  const jar = await cookies();
  const { data: prof } = await db.from("profiles").select("kwop_k, intended_plan, source").eq("id", user.id).maybeSingle();
  const patch: Record<string, unknown> = {};
  const k = await kwopK();
  if (k && !prof?.kwop_k) patch.kwop_k = k;
  const plan = jar.get("ss_plan")?.value;
  if (plan && !prof?.intended_plan) patch.intended_plan = plan.slice(0, 60);
  const src = jar.get("ss_src")?.value;
  if (src && !prof?.source) {
    try {
      patch.source = JSON.parse(src);
    } catch {}
  }
  if (Object.keys(patch).length) await db.from("profiles").upsert({ id: user.id, email: user.email, ...patch });
  if (body.isNew) track("signup", user.email);

  const { data: latest } = await db
    .from("solves")
    .select("id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return NextResponse.json({ ok: true, latest: latest?.id ?? null });
}
