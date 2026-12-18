"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// The VSL sits below the fold: its code loads only when the visitor scrolls near it.
const Vsl = dynamic(() => import("./Vsl").then((m) => m.Vsl), { ssr: false, loading: () => <Frame /> });

function Frame({ video }: { video?: boolean }) {
  return (
    <div
      className={`rounded-[24px] bg-night-2 ring-1 ring-white/10 ${video ? "aspect-square sm:aspect-[16/9]" : "aspect-[4/5] sm:aspect-[16/9]"}`}
      aria-hidden
    />
  );
}

// The explainer film (video/ → public/vsl.mp4 16:9, public/vsl-square.mp4 1:1 for phones).
// Muted, loops like a background video; with reduced motion it waits on its cover frame.
function Film() {
  const [phone] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const name = phone ? "vsl-square" : "vsl";
  return (
    <div className="overflow-hidden rounded-[24px] ring-1 ring-white/10" data-testid="vsl">
      <video
        src={`/${name}.mp4`}
        poster={`/${name}.jpg`}
        autoPlay={!reduce}
        muted
        loop
        playsInline
        controls={reduce}
        preload={reduce ? "none" : "auto"}
        aria-label="Snapsolve in 30 seconds: snap the exercise, watch it get solved, read every step."
        className={`block w-full bg-night-2 ${phone ? "aspect-square" : "aspect-[16/9]"}`}
      />
    </div>
  );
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
  return <div ref={ref}>{near ? hasVideo ? <Film /> : <Vsl /> : <Frame video={hasVideo} />}</div>;
}
