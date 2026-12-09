import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

const Answers = z
  .object({
    grade: z.string().max(40).optional(),
    need: z.enum(["understand", "check", "test"]).optional(),
    style: z.enum(["short", "detailed"]).optional(),
    subjects: z.array(z.string().max(30)).max(12).optional(),
    stuck: z.string().max(40).optional(),
  })
  .strict();

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const { data } = await supabaseAdmin().from("profiles").select("answers").eq("id", user.id).maybeSingle();
  return NextResponse.json({ answers: data?.answers ?? {} });
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const parsed = Answers.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
  const db = supabaseAdmin();
  const { data } = await db.from("profiles").select("answers").eq("id", user.id).maybeSingle();
  const answers = { ...((data?.answers as object) ?? {}), ...parsed.data };
  await db.from("profiles").upsert({ id: user.id, email: user.email, answers });
  return NextResponse.json({ answers });
}
