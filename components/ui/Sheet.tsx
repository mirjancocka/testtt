"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function useIsPhone() {
  const [phone, setPhone] = useState(true);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 639px)");
    const f = () => setPhone(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return phone;
}

type Props = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  // full: full screen on a phone (paywall). bottom: bottom sheet with a grab handle (checkout, sign-up).
  mode?: "full" | "bottom";
  width?: number;
  label: string;
  closeSide?: "left" | "right";
  className?: string;
  z?: number;
  testId?: string;
};

export function Sheet({ open, onClose, children, mode = "bottom", width = 480, label, closeSide = "left", className, z = 50, testId }: Props) {
  const phone = useIsPhone();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 36, mass: 0.9 };
  const full = phone && mode === "full";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0" style={{ zIndex: z }} role="dialog" aria-modal="true" aria-label={label} data-testid={testId}>
          <motion.div
            className="absolute inset-0 bg-[#0b0b0f]/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22 }}
            onClick={onClose}
          />
          <motion.div
            className={cn(
              "absolute flex flex-col overflow-hidden bg-paper text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,.45)]",
              phone
                ? full
                  ? "inset-0"
                  : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[24px]"
                : "left-1/2 top-1/2 max-h-[90dvh] rounded-[24px] border border-rule",
              className,
            )}
            style={phone ? (full ? { paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" } : { paddingBottom: "env(safe-area-inset-bottom)" }) : { width, x: "-50%", y: "-50%" }}
            initial={phone ? { y: "100%" } : { opacity: 0, scale: 0.96, x: "-50%", y: "-46%" }}
            animate={phone ? { y: 0 } : { opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={phone ? { y: "100%" } : { opacity: 0, scale: 0.97, x: "-50%", y: "-47%" }}
            transition={spring}
            drag={phone && !full ? "y" : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => {
              if (i.offset.y > 120 || i.velocity.y > 600) onClose();
            }}
          >
            {phone && !full && (
              <div className="flex justify-center pb-1 pt-2.5">
                <span className="h-1.5 w-10 rounded-full bg-ink/15" />
              </div>
            )}
            <button
              onClick={onClose}
              aria-label="Close"
              data-testid="sheet-close"
              className={cn(
                "absolute top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-ink/5 text-ink transition hover:bg-ink/10 active:scale-95",
                closeSide === "left" ? "left-3" : "right-3",
                phone && !full && "top-4",
              )}
              style={full ? { top: "calc(12px + env(safe-area-inset-top))" } : undefined}
            >
              <X className="h-5 w-5" />
            </button>
            <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
