import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { track } from "@/lib/kwop";

const ALLOWED = ["paywall_view", "onboarding_done", "feature_used"] as const;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { type?: string; detail?: string };
  const type = ALLOWED.find((t) => t === body.type);
  if (!type) return NextResponse.json({ ok: false }, { status: 400 });
  const user = await getUser();
  if (user?.email) track(type, user.email, typeof body.detail === "string" ? body.detail.slice(0, 60) : undefined);
  return NextResponse.json({ ok: true });
}
