export type Step = { title: string; explanation: string; math?: string };
export type SolveView = {
  id: string;
  unlocked: boolean;
  readable: boolean;
  subject: string;
  topic: string;
  title: string;
  problem: string;
  answer: string | null;
  stepCount: number;
  steps: Step[];
  lockedTitles: number;
  check: string | null;
  tip: string | null;
  simpler: Step[] | null;
  imageUrl: string | null;
  createdAt: string;
};
export type Tier = "free" | "basic" | "pro" | "plus";
export type KwopPlan = {
  id: number;
  name: string;
  price_cents: number;
  currency: string;
  interval: string;
  per_day: string;
  yearly: { price_cents: number; per_day: string } | null;
};
export type Viewer = { email: string; tier: Tier; planId: number | null } | null;
export type Answers = { grade?: string; need?: "understand" | "check" | "test"; style?: "short" | "detailed"; subjects?: string[] };

export const shortName = (n: string) => n.replace(/^snapsolve\s+/i, "");
export const tierOfName = (n?: string | null): Tier => {
  const s = (n || "").toLowerCase();
  return s.includes("plus") ? "plus" : s.includes("pro") ? "pro" : s.includes("basic") ? "basic" : "free";
};
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
