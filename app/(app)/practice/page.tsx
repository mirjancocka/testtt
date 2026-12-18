import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Target } from "lucide-react";
import { getMe } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { LIMITS } from "@/lib/quotas";
import { PracticeList } from "@/components/app/PracticeList";
import type { PracticeProblem } from "@/components/app/PracticeView";

export const metadata: Metadata = { title: "Practice" };

export default async function PracticePage() {
  const me = (await getMe())!;
  const allowed = LIMITS[me.tier].practice > 0;
  if (!allowed)
    return (
      <div>
        <p className="label">[ Practice ]</p>
        <h1 className="mt-2 text-[32px] font-bold tracking-[-0.04em] sm:text-[40px]">Check yourself before the test</h1>
        <div className="relative mt-8 overflow-hidden rounded-[22px] border border-rule bg-card p-6" data-testid="practice-locked">
          <div className="blur-lock space-y-3" aria-hidden>
            <p className="font-hand text-[22px] font-bold">3x² + 7x + 2 = 0</p>
            <div className="h-3 w-2/3 rounded bg-ink/20" />
            <div className="h-3 w-1/2 rounded bg-ink/20" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/70 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-paper">
              <Lock className="h-5 w-5" />
            </span>
            <p className="max-w-[320px] text-[15px] font-semibold">After each solution, get a similar exercise to try on your own.</p>
            <Link href="/pricing" className="cta inline-flex h-12 items-center rounded-full bg-ink px-6 font-semibold text-paper">
              Unlock with Pro
            </Link>
          </div>
        </div>
      </div>
    );

  const { data } = await supabaseAdmin().from("practice").select("id, subject, created_at, problem").eq("user_id", me.id).order("created_at", { ascending: false }).limit(100);
  const items = (data ?? []).map((r) => ({ id: r.id, subject: r.subject, created_at: r.created_at, problem: r.problem as unknown as PracticeProblem }));
  return (
    <div>
      <p className="label">[ Practice ]</p>
      <h1 className="mt-2 text-[32px] font-bold tracking-[-0.04em] sm:text-[40px]">Your practice exercises</h1>
      {items.length === 0 ? (
        <div className="mt-10 rounded-[22px] border border-dashed border-rule bg-card px-6 py-14 text-center" data-testid="practice-empty">
          <Target className="mx-auto h-8 w-8 text-indigo" />
          <p className="mt-3 text-[17px] font-semibold">Open a solution and tap &quot;Practice a similar one&quot;.</p>
          <Link href="/history" className="mt-5 inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-paper">
            Go to History
          </Link>
        </div>
      ) : (
        <PracticeList items={items} />
      )}
    </div>
  );
}
