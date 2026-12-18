"use client";
import { BookMarked, Camera, FolderOpen, Target, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/solve", label: "Solve", I: Camera },
  { href: "/history", label: "History", I: FolderOpen },
  { href: "/practice", label: "Practice", I: Target },
  { href: "/subjects", label: "Subjects", I: BookMarked },
  { href: "/account", label: "Account", I: UserRound },
];

export function AppNav({ planLabel }: { planLabel: string }) {
  const path = usePathname();
  const active = (h: string) => path === h || path.startsWith(h + "/") || (h === "/history" && path.startsWith("/s/"));
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-rule bg-paper px-4 py-5 lg:flex">
        <Logo href="/solve" className="px-2" />
        <nav className="mt-8 space-y-1">
          {TABS.map(({ href, label, I }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex h-11 items-center gap-3 rounded-[14px] px-3 text-[15px] font-semibold transition",
                active(href) ? "bg-ink text-paper" : "text-ink-2 hover:bg-ink/5 hover:text-ink",
              )}
            >
              <I className="h-[18px] w-[18px]" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-[16px] border border-rule bg-card p-4">
          <p className="label">[ Your plan ]</p>
          <p className="mt-1 text-[15px] font-bold">{planLabel}</p>
          <Link href={planLabel === "Free" ? "/pricing" : "/account"} className="mt-2 inline-block text-[13.5px] font-semibold text-indigo hover:underline">
            {planLabel === "Free" ? "See plans" : "Manage plan"}
          </Link>
        </div>
      </aside>
      <header style={{ paddingTop: "env(safe-area-inset-top)", height: "calc(3.5rem + env(safe-area-inset-top))" }} className="sticky top-0 z-30 flex items-center justify-between border-b border-rule bg-paper/85 px-4 backdrop-blur-xl lg:hidden">
        <Logo href="/solve" />
        <span className="rounded-full bg-card px-3 py-1 text-[12.5px] font-semibold ring-1 ring-rule">{planLabel}</span>
      </header>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-rule bg-paper/90 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        data-testid="tabbar"
      >
        {TABS.map(({ href, label, I }) => (
          <Link key={href} href={href} className={cn("flex h-[62px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95", active(href) ? "text-ink" : "text-muted")}>
            <span className={cn("grid h-8 w-12 place-items-center rounded-full transition", active(href) && "bg-ink text-paper")}>
              <I className="h-[18px] w-[18px]" />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
