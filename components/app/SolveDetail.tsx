"use client";
import { useRouter } from "next/navigation";
import { TryFlow } from "@/components/funnel/TryFlow";
import type { Answers, SolveView, Viewer } from "@/components/funnel/types";

export function SolveDetail({ viewer, view, answers }: { viewer: Viewer; view: SolveView; answers: Answers }) {
  const router = useRouter();
  return <TryFlow viewer={viewer} initial={view} answers={answers} variant="app" onChange={() => router.refresh()} />;
}
