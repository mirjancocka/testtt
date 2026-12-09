// Quotas per billing period, counted on the server. Keyed by plan tier (derived from the Kwop plan name),
// never by price: prices and ids always come from Kwop.
export type Tier = "free" | "basic" | "pro" | "plus";
export type Kind = "solve" | "simpler" | "practice";

export const LIMITS: Record<Tier, { solve: number; simpler: number; practice: number; historyDays: number | null }> = {
  free: { solve: 0, simpler: 0, practice: 0, historyDays: 7 },
  basic: { solve: 30, simpler: 30, practice: 0, historyDays: 7 },
  pro: { solve: 150, simpler: 150, practice: 100, historyDays: null },
  plus: { solve: 500, simpler: 500, practice: 400, historyDays: null },
};

export const ANON_DAILY_TRIES = 3;

export function tierOf(planName: string | null | undefined): Tier {
  const n = (planName || "").toLowerCase();
  if (n.includes("plus")) return "plus";
  if (n.includes("pro")) return "pro";
  if (n.includes("basic")) return "basic";
  return "free";
}

export const NEXT_TIER: Record<Tier, Tier | null> = { free: "pro", basic: "pro", pro: "plus", plus: null };

// Copy in the niche's words, used by the paywall and the upgrade sheet.
export const PLAN_COPY: Record<Exclude<Tier, "free">, { tag: string; unlock: string[]; adds: string[] }> = {
  basic: {
    tag: "For a quick check",
    unlock: ["30 photo solves a month", "Every step, explained", "Explain again in simpler words", "Your last 7 days of history"],
    adds: [],
  },
  pro: {
    tag: "For every homework night",
    unlock: [
      "150 photo solves a month",
      "Every step, explained",
      "Explain again in simpler words",
      "100 practice exercises to check yourself",
      "Your history, saved by subject, forever",
    ],
    adds: ["5× more solves: 150 a month", "Practice: a similar exercise to check yourself", "History by subject, kept forever"],
  },
  plus: {
    tag: "For finals season",
    unlock: [
      "500 photo solves a month",
      "Everything in Pro",
      "400 practice exercises a month",
      "Priority support",
    ],
    adds: ["500 solves a month instead of 150", "400 practice exercises a month", "Priority support"],
  },
};

export function periodKey(until?: string | null) {
  // Usage resets every calendar month (UTC). Simple, predictable for students.
  const d = new Date();
  void until;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
