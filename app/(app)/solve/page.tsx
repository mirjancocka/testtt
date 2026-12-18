import type { Metadata } from "next";
import { getMe } from "@/lib/session";
import { getAnswers, getUsage, latestSolve } from "@/lib/appdata";
import { SolveHome } from "@/components/app/SolveHome";

export const metadata: Metadata = { title: "Solve" };

export default async function SolvePage() {
  const me = (await getMe())!;
  const [answers, usage, latest] = await Promise.all([getAnswers(me.id), getUsage(me), latestSolve(me)]);
  // A free user lands back on their locked solution; a paying user starts on a fresh photo.
  const initial = me.tier === "free" && latest && !latest.unlocked && latest.readable ? latest : null;
  return (
    <SolveHome
      viewer={{ email: me.email, tier: me.tier, planId: me.plan.plan?.id ?? null }}
      answers={answers}
      usage={usage}
      initial={initial}
    />
  );
}
