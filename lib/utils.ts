import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...v: ClassValue[]) {
  return twMerge(clsx(v));
}
export const SUBJECT_COLORS: Record<string, string> = {
  Algebra: "#4f46e5",
  Geometry: "#0891b2",
  Calculus: "#7c3aed",
  Trigonometry: "#2563eb",
  Statistics: "#0d9488",
  Chemistry: "#16a34a",
  Physics: "#ea580c",
  Biology: "#65a30d",
  Economics: "#ca8a04",
  English: "#db2777",
  History: "#b45309",
  Other: "#6b6a66",
};
export function subjectColor(s?: string | null) {
  return SUBJECT_COLORS[s || "Other"] ?? SUBJECT_COLORS.Other;
}
