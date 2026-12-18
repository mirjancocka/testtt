import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { cancelPlan } from "@/lib/kwop";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST() {
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const db = supabaseAdmin();
  if (me.plan.paid) await cancelPlan(me.email).catch(() => null);
  const { data: files } = await db.storage.from("uploads").list(me.id, { limit: 1000 });
  if (files?.length) await db.storage.from("uploads").remove(files.map((f) => `${me.id}/${f.name}`));
  const { error } = await db.auth.admin.deleteUser(me.id); // cascades to profiles, solves, practice, usage
  if (error) return NextResponse.json({ error: "We couldn't delete your account. Try again." }, { status: 500 });
  await (await supabaseServer()).auth.signOut();
  return NextResponse.json({ ok: true });
}
