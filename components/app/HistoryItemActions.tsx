"use client";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function HistoryItemActions({ id, kind = "solve" }: { id: string; kind?: "solve" | "practice" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      aria-label="Delete"
      disabled={busy}
      onClick={async () => {
        if (!confirm(kind === "solve" ? "Delete this exercise and its photo?" : "Delete this practice exercise?")) return;
        setBusy(true);
        await fetch(kind === "solve" ? `/api/solve/${id}` : `/api/practice/${id}`, { method: "DELETE" });
        router.refresh();
      }}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );
}
