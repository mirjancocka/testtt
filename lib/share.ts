import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { getPlan } from "./kwop";
import type { Solution } from "./ai";

// A shared solution is public only if it belongs to a paying user (they could see it in full).
export async function getShared(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = supabaseAdmin();
  const { data } = await db.from("solves").select("id, user_id, subject, topic, title, result").eq("id", id).maybeSingle();
  if (!data?.user_id || !data.result) return null;
  const { data: prof } = await db.from("profiles").select("email").eq("id", data.user_id).maybeSingle();
  const plan = await getPlan(prof?.email);
  const r = data.result as unknown as Solution;
  return {
    id: data.id,
    subject: data.subject ?? r.subject,
    topic: data.topic ?? r.topic,
    title: data.title ?? r.title,
    problem: r.problem,
    answer: plan.paid ? r.answer : null,
    stepCount: r.steps?.length ?? 0,
    firstStep: r.steps?.[0] ?? null,
  };
}
