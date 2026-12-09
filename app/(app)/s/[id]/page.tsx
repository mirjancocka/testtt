import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getMe } from "@/lib/session";
import { getAnswers, getSolveView } from "@/lib/appdata";
import { SolveDetail } from "@/components/app/SolveDetail";

export const metadata: Metadata = { title: "Solution" };

export default async function SolvePageDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const me = (await getMe())!;
  const [view, answers] = await Promise.all([getSolveView(id, me), getAnswers(me.id)]);
  if (!view) notFound();
  return (
    <div>
      <Link href="/history" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> History
      </Link>
      <div className="mt-4">
        <SolveDetail viewer={{ email: me.email, tier: me.tier, planId: me.plan.plan?.id ?? null }} view={view} answers={answers} />
      </div>
    </div>
  );
}
