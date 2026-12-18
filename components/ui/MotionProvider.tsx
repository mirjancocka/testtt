"use client";
import { LazyMotion } from "framer-motion";

const features = () => import("@/lib/motion-features").then((r) => r.default);

// Every animated element uses the light `m` component; the engine (incl. drag for sheets) loads on its own.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={features}>{children}</LazyMotion>;
}
