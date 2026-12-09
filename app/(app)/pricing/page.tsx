import type { Metadata } from "next";
import { getMe } from "@/lib/session";
import { getAnswers, latestSolve } from "@/lib/appdata";
import { PricingClient } from "@/components/app/PricingClient";

export const metadata: Metadata = { title: "Plans" };

// The paywall for logged-in users. Never linked from the landing page.
export default async function PricingPage() {
  const me = (await getMe())!;
  const [answers, latest] = await Promise.all([getAnswers(me.id), latestSolve(me)]);
  const { cookies } = await import("next/headers");
  const intended = (await cookies()).get("ss_plan")?.value ?? null;
  return <PricingClient answers={answers} subject={latest?.subject} currentPlanId={me.plan.paid ? (me.plan.plan?.id ?? null) : null} intended={intended} />;
}
