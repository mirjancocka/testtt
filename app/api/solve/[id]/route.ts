import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { deviceId } from "@/lib/device";
import { loadOwned, toView } from "@/lib/solves";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { track } from "@/lib/kwop";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await getMe();
  const row = await loadOwned(id, me?.id ?? null, await deviceId());
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const unlocked = !!me && me.tier !== "free";
  return NextResponse.json(await toView(row, unlocked));
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await getMe();
  const row = await loadOwned(id, me?.id ?? null, await deviceId());
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const db = supabaseAdmin();
  if (row.image_path && !row.image_path.startsWith("/")) await db.storage.from("uploads").remove([row.image_path]);
  await db.from("solves").delete().eq("id", row.id);
  if (me) track("feature_used", me.email, "delete_solve");
  return NextResponse.json({ ok: true });
}
