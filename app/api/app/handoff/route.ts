import { NextResponse } from "next/server";
import { z } from "zod";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

// The store app opens the website to subscribe. This one-time link logs the same
// account into the browser and lands on the plans page with the chosen plan.
const Body = z.object({ plan: z.string().regex(/^[A-Za-z ]{1,20}$/), period: z.enum(["month", "year"]) });

export async function POST(req: Request) {
  const me = await getMe();
  if (!me) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({ type: "magiclink", email: me.email });
  const token = data?.properties?.hashed_token;
  if (error || !token) {
    console.error("[handoff]", error);
    return NextResponse.json({ error: "Try again in a moment." }, { status: 502 });
  }
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const next = `/pricing?plan=${encodeURIComponent(parsed.data.plan)}&period=${parsed.data.period}&from=app`;
  const url = `${origin}/auth/confirm?token_hash=${encodeURIComponent(token)}&type=magiclink&next=${encodeURIComponent(next)}`;
  return NextResponse.json({ url });
}
