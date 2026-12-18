import type { Metadata } from "next";
import Link from "next/link";
import { Camera, ChevronRight, Lock } from "lucide-react";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { LIMITS } from "@/lib/quotas";
import { subjectColor } from "@/lib/utils";
import { HistoryItemActions } from "@/components/app/HistoryItemActions";

export const metadata: Metadata = { title: "History" };

function day(d: string) {
  const date = new Date(d);
  const today = new Date();
  const y = new Date(Date.now() - 864e5);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === y.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

function cutoffFor(days: number | null) {
  return days ? Date.now() - days * 864e5 : 0;
}

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const me = (await getMe())!;
  const { subject } = await searchParams;
  let q = supabaseAdmin().from("solves").select("id, subject, topic, title, created_at").eq("user_id", me.id).order("created_at", { ascending: false }).limit(300);
  if (subject) q = q.eq("subject", subject.slice(0, 40));
  const { data } = await q;
  const rows = data ?? [];
  const days = LIMITS[me.tier].historyDays;
  const cutoff = cutoffFor(days);
  const groups = new Map<string, typeof rows>();
  rows.forEach((r) => {
    const k = day(r.created_at);
    groups.set(k, [...(groups.get(k) ?? []), r]);
  });

  return (
    <div>
      <p className="label">[ History ]</p>
      <h1 className="mt-2 text-[32px] font-bold tracking-[-0.04em] sm:text-[40px]">{subject ? subject : "Every exercise"}</h1>
      {subject && (
        <Link href="/history" className="mt-2 inline-block text-[14px] font-semibold text-indigo hover:underline">
          Show all subjects
        </Link>
      )}
      {rows.length === 0 ? (
        <div className="mt-10 rounded-[22px] border border-dashed border-rule bg-card px-6 py-14 text-center" data-testid="history-empty">
          <p className="text-[17px] font-semibold">Your solved exercises will show up here.</p>
          <Link href="/solve" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-paper">
            <Camera className="h-4 w-4" /> Solve one now
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {[...groups.entries()].map(([label, items]) => (
            <section key={label}>
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
              <ul className="mt-3 divide-y divide-rule overflow-hidden rounded-[20px] border border-rule bg-card">
                {items.map((r) => {
                  const locked = cutoff && new Date(r.created_at).getTime() < cutoff;
                  const color = subjectColor(r.subject);
                  return (
                    <li key={r.id} className="flex items-center gap-3 pr-2">
                      {locked ? (
                        <Link href="/pricing" className="flex min-w-0 flex-1 items-center gap-3 px-4 py-4">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper-2">
                            <Lock className="h-4 w-4 text-muted" />
                          </span>
                          <span className="min-w-0">
                            <span className="blur-lock block truncate text-[15.5px] font-semibold">{r.title}</span>
                            <span className="text-[13px] font-semibold text-indigo">Unlock with Pro: history kept forever</span>
                          </span>
                        </Link>
                      ) : (
                        <Link href={`/s/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-4 transition hover:bg-paper-2/60">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[13px] font-bold" style={{ background: `${color}14`, color }}>
                            {(r.subject || "O").slice(0, 2)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15.5px] font-semibold">{r.title}</span>
                            <span className="block truncate text-[13px] text-muted">
                              {r.subject} · {r.topic}
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                        </Link>
                      )}
                      <HistoryItemActions id={r.id} />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
