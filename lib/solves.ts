import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import type { Solution, Step } from "./ai";

export type SolveRow = {
  id: string;
  user_id: string | null;
  device_id: string | null;
  subject: string | null;
  topic: string | null;
  title: string | null;
  image_path: string | null;
  result: Solution | null;
  simpler: Step[] | null;
  created_at: string;
};

export type SolveView = {
  id: string;
  unlocked: boolean;
  readable: boolean;
  subject: string;
  topic: string;
  title: string;
  problem: string;
  answer: string | null; // null when locked
  stepCount: number;
  steps: (Step & { locked?: false })[]; // locked: only step 1
  lockedTitles: number; // number of hidden steps
  check: string | null;
  tip: string | null;
  simpler: Step[] | null;
  imageUrl: string | null;
  createdAt: string;
};

export async function signedImage(path: string | null) {
  if (!path) return null;
  if (path.startsWith("/")) return path; // bundled example
  const { data } = await supabaseAdmin().storage.from("uploads").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function toView(row: SolveRow, unlocked: boolean): Promise<SolveView> {
  const r = row.result;
  const steps = r?.steps ?? [];
  return {
    id: row.id,
    unlocked,
    readable: r?.readable !== false,
    subject: row.subject ?? r?.subject ?? "Other",
    topic: row.topic ?? r?.topic ?? "",
    title: row.title ?? r?.title ?? "Your exercise",
    problem: r?.problem ?? "",
    answer: unlocked ? (r?.answer ?? "") : null,
    stepCount: steps.length,
    steps: unlocked ? steps : steps.slice(0, 1),
    lockedTitles: unlocked ? 0 : Math.max(0, steps.length - 1),
    check: unlocked ? (r?.check ?? null) : null,
    tip: r?.readable === false ? (r?.tip ?? null) : unlocked ? (r?.tip ?? null) : null,
    simpler: unlocked ? row.simpler : null,
    imageUrl: await signedImage(row.image_path),
    createdAt: row.created_at,
  };
}

export async function loadOwned(id: string, userId: string | null, deviceId: string | null): Promise<SolveRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabaseAdmin().from("solves").select("*").eq("id", id).maybeSingle();
  const row = data as SolveRow | null;
  if (!row) return null;
  if (row.user_id && row.user_id === userId) return row;
  if (!row.user_id && deviceId && row.device_id === deviceId) return row;
  return null;
}
