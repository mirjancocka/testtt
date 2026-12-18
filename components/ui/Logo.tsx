import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#111111" />
      <path d="M9 11V9.5A1.5 1.5 0 0 1 10.5 8H12M20 8h1.5A1.5 1.5 0 0 1 23 9.5V11M23 21v1.5a1.5 1.5 0 0 1-1.5 1.5H20M12 24h-1.5A1.5 1.5 0 0 1 9 22.5V21" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M12.2 16.4l2.6 2.6 5.2-6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function Logo({ href = "/", className, light }: { href?: string; className?: string; light?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label="Snapsolve home">
      <LogoMark />
      <span className={cn("text-[18px] font-bold tracking-[-0.03em]", light ? "text-white" : "text-ink")}>Snapsolve</span>
    </Link>
  );
}
