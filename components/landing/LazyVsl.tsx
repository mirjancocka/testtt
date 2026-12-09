"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// The VSL sits below the fold: its code loads only when the visitor scrolls near it.
const Vsl = dynamic(() => import("./Vsl").then((m) => m.Vsl), { ssr: false, loading: () => <Frame /> });

function Frame() {
  return <div className="aspect-[4/5] rounded-[24px] bg-night-2 ring-1 ring-white/10 sm:aspect-[16/9]" aria-hidden />;
}

export function LazyVsl({ hasVideo }: { hasVideo?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref}>{near ? <Vsl hasVideo={hasVideo} /> : <Frame />}</div>;
}
