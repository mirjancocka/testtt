import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await supabaseAdmin().from("practice").delete().eq("id", id).eq("user_id", me.id);
  return NextResponse.json({ ok: true });
}
