import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  size?: "lg" | "md" | "sm";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  tone?: "ink" | "light";
  "data-testid"?: string;
};

// The one main action: a pill with a breathing glow and an arrow that nudges.
export function MainButton({ children, href, onClick, size = "lg", className, disabled, type = "button", tone = "ink", ...rest }: Props) {
  const cls = cn(
    "cta group inline-flex select-none items-center justify-center gap-3 rounded-full font-semibold tracking-[-0.01em] disabled:opacity-60 disabled:pointer-events-none",
    tone === "ink" ? "bg-ink text-paper hover:bg-[#222]" : "bg-white text-[#111] hover:bg-[#f2f2f2]",
    size === "lg" && "h-[64px] pl-7 pr-2.5 text-[17px]",
    size === "md" && "h-[54px] pl-6 pr-2 text-[16px]",
    size === "sm" && "h-10 pl-4 pr-1.5 text-[14px] [animation:none]",
    className,
  );
  const arrow = (
    <span
      className={cn(
        "cta-arrow grid place-items-center rounded-full",
        tone === "ink" ? "bg-hl text-[#111]" : "bg-[#111] text-white",
        size === "lg" ? "h-11 w-11" : size === "md" ? "h-10 w-10" : "h-7 w-7",
      )}
    >
      <ArrowRight className={size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5"} strokeWidth={2.4} />
    </span>
  );
  if (href)
    return (
      <Link href={href} className={cls} data-testid={rest["data-testid"]}>
        {children}
        {arrow}
      </Link>
    );
  return (
    <button type={type} onClick={onClick} className={cls} disabled={disabled} data-testid={rest["data-testid"]}>
      {children}
      {arrow}
    </button>
  );
}

export function Button({
  className,
  variant = "outline",
  ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "outline" | "ghost" | "solid" | "danger" }) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-[14px] px-4 text-[15px] font-semibold transition active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none",
        variant === "outline" && "border border-rule bg-card text-ink hover:border-ink/30",
        variant === "ghost" && "text-ink hover:bg-ink/5",
        variant === "solid" && "bg-ink text-paper hover:opacity-90",
        variant === "danger" && "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
        className,
      )}
    />
  );
}
