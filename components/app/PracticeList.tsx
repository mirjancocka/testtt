"use client";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { MathText } from "@/components/ui/MathText";
import { cn, subjectColor } from "@/lib/utils";
import { HistoryItemActions } from "./HistoryItemActions";
import { PracticeView, type PracticeProblem } from "./PracticeView";

export function PracticeList({ items }: { items: { id: string; subject: string | null; created_at: string; problem: PracticeProblem }[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <ul className="mt-8 space-y-3">
      {items.map((x) => {
        const c = subjectColor(x.subject);
        return (
          <li key={x.id} className="overflow-hidden rounded-[20px] border border-rule bg-card">
            <div className="flex items-center gap-2 pr-2">
              <button onClick={() => setOpen(open === x.id ? null : x.id)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-4 text-left">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c }} />
                <MathText text={x.problem.problem} className="line-clamp-1 flex-1 text-[15px] font-semibold" />
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition", open === x.id && "rotate-180")} />
              </button>
              <HistoryItemActions id={x.id} kind="practice" />
            </div>
            {open === x.id && (
              <div className="border-t border-rule p-3">
                <PracticeView p={x.problem} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
