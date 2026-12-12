"use client";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="grid min-h-[70dvh] place-items-center px-5 text-center">
      <div>
        <p className="text-[24px] font-bold tracking-[-0.02em]">Something went wrong on our side.</p>
        <p className="mt-2 text-[16px] text-muted">Your solutions are safe. Try again.</p>
        <button onClick={reset} className="mt-6 h-12 rounded-full bg-ink px-6 font-semibold text-paper">
          Try again
        </button>
      </div>
    </div>
  );
}
