import Script from "next/script";
import { Logo } from "@/components/ui/Logo";
import { AuthForm } from "./AuthForm";

export function AuthCard({ mode, title, sub, next }: { mode: "signup" | "login"; title: string; sub: string; next: string }) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <Script src="https://kwop.io/flow.js" data-site="s_4e9e2409f9" strategy="afterInteractive" />
      <div className="dot-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-[-160px] h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-indigo/15 blur-[100px]" />
      <div className="relative w-full max-w-[420px]">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-8 rounded-[26px] border border-rule bg-card p-6 shadow-[0_30px_70px_-40px_rgba(17,17,17,.45)] sm:p-8">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em]">{title}</h1>
          <p className="mt-1.5 text-[15px] text-muted">{sub}</p>
          <div className="mt-6">
            <AuthForm mode={mode} next={next} />
          </div>
        </div>
      </div>
    </div>
  );
}
