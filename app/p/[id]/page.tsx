import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { getShared } from "@/lib/share";
import { plain } from "@/lib/og";
import { Logo } from "@/components/ui/Logo";
import { MainButton } from "@/components/ui/MainButton";
import { MathText } from "@/components/ui/MathText";
import { subjectColor } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = await getShared((await params).id);
  // Shared solutions are students' own homework: viewable by link, kept out of search results.
  const robots = { index: false, follow: true };
  if (!s) return { title: "Solution", robots };
  return { title: plain(s.title), description: `${s.subject}: ${plain(s.topic)}. ${s.stepCount} steps, explained in plain words by Snapsolve.`, robots };
}

export default async function SharedPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await getShared((await params).id);
  if (!s) notFound();
  const c = subjectColor(s.subject);
  return (
    <div className="min-h-dvh px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-[640px]">
        <Logo />
        <p className="label mt-10">[ Solved with Snapsolve ]</p>
        <article className="notebook mt-4 rounded-[22px] border border-rule p-6 pl-12 sm:p-8 sm:pl-14">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em]" style={{ background: `${c}14`, color: c }}>
            {s.subject}
          </span>
          <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-[-0.03em]">
            <MathText text={s.title} />
          </h1>
          <MathText as="p" text={s.problem} className="mt-3 text-[16px]" />
          {s.answer && (
            <p className="mt-5 text-[22px] font-bold">
              <span className="hl">
                <MathText text={s.answer.includes("$") ? s.answer : `$${s.answer}$`} />
              </span>
            </p>
          )}
          {s.firstStep && (
            <div className="mt-6 rounded-2xl bg-card p-4 ring-1 ring-rule">
              <p className="text-[15px] font-bold">
                1. <MathText text={s.firstStep.title} />
              </p>
              <MathText as="p" text={s.firstStep.explanation} className="mt-1 text-[15px] text-ink-2" />
            </div>
          )}
          <p className="mt-4 inline-flex items-center gap-1.5 text-[14px] text-muted">
            <Lock className="h-4 w-4" /> {Math.max(0, s.stepCount - 1)} more steps in the app
          </p>
        </article>
        <div className="mt-8 text-center">
          <p className="text-[18px] font-bold tracking-[-0.02em]">Stuck on your own homework?</p>
          <div className="mt-4 flex justify-center">
            <MainButton href="/#try">Solve my homework</MainButton>
          </div>
        </div>
      </div>
    </div>
  );
}
