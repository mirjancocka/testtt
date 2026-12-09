import type { Metadata } from "next";
import Link from "next/link";
import { BookMarked } from "lucide-react";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { subjectColor } from "@/lib/utils";

export const metadata: Metadata = { title: "Subjects" };

export default async function SubjectsPage() {
  const me = (await getMe())!;
  const { data } = await supabaseAdmin().from("solves").select("subject, topic, created_at").eq("user_id", me.id).order("created_at", { ascending: false }).limit(1000);
  const map = new Map<string, { n: number; topics: Set<string>; last: string }>();
  (data ?? []).forEach((r) => {
    const k = r.subject || "Other";
    const e = map.get(k) ?? { n: 0, topics: new Set<string>(), last: r.created_at };
    e.n++;
    if (r.topic) e.topics.add(r.topic);
    map.set(k, e);
  });
  const subjects = [...map.entries()].sort((a, b) => b[1].n - a[1].n);
  return (
    <div>
      <p className="label">[ Subjects ]</p>
      <h1 className="mt-2 text-[32px] font-bold tracking-[-0.04em] sm:text-[40px]">Your classes</h1>
      {subjects.length === 0 ? (
        <div className="mt-10 rounded-[22px] border border-dashed border-rule bg-card px-6 py-14 text-center">
          <BookMarked className="mx-auto h-8 w-8 text-indigo" />
          <p className="mt-3 text-[17px] font-semibold">Solve an exercise and its subject shows up here.</p>
          <Link href="/solve" className="mt-5 inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-paper">
            Solve one now
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {subjects.map(([name, e]) => {
            const c = subjectColor(name);
            return (
              <Link key={name} href={`/history?subject=${encodeURIComponent(name)}`} className="group rounded-[20px] border border-rule bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgba(17,17,17,.4)]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[18px] font-bold">
                    <span className="h-3 w-3 rounded-full" style={{ background: c }} />
                    {name}
                  </span>
                  <span className="font-mono text-[13px] text-muted">{e.n} solved</span>
                </div>
                <p className="mt-2 line-clamp-2 text-[14px] text-muted">{[...e.topics].slice(0, 4).join(" · ")}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
