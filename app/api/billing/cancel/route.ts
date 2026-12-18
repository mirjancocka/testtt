import { NextResponse } from "next/server";
import { getMe } from "@/lib/session";
import { cancelPlan, getPlan } from "@/lib/kwop";

export async function POST() {
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const r = await cancelPlan(me.email);
  await getPlan(me.email, { fresh: true });
  return NextResponse.json({ message: r.data.message ?? "Your subscription is canceled.", manage_url: r.data.manage_url ?? null }, { status: r.status >= 400 ? 502 : 200 });
}
