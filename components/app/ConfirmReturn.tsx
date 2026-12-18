"use client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UnlockFilm } from "@/components/funnel/UnlockFilm";
import { shortName } from "@/components/funnel/types";

export function ConfirmReturn({ refId }: { refId: string }) {
  const router = useRouter();
  const [film, setFilm] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("/api/checkout/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: refId }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => (d.paid ? setFilm(d.plan?.name ? shortName(d.plan.name) : "your plan") : setFailed(true)))
      .catch(() => setFailed(true));
  }, [refId]);
  if (film)
    return (
      <UnlockFilm
        planName={film}
        onDone={() => {
          router.replace("/solve");
          router.refresh();
        }}
      />
    );
  return (
    <div className="grid min-h-[50vh] place-items-center text-center">
      {failed ? (
        <div>
          <p className="text-[18px] font-semibold">We&apos;re still confirming your payment.</p>
          <p className="mt-1 text-[15px] text-muted">It can take a minute. Your solution is saved.</p>
          <button onClick={() => location.reload()} className="mt-5 h-11 rounded-full bg-ink px-5 font-semibold text-paper">
            Check again
          </button>
        </div>
      ) : (
        <p className="inline-flex items-center gap-2 text-[16px] text-muted">
          <Loader2 className="h-5 w-5 animate-spin" /> Unlocking your plan…
        </p>
      )}
    </div>
  );
}
