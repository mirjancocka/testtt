import Link from "next/link";
import { Logo } from "./Logo";

export function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-10 sm:py-16">
      <Logo />
      <h1 className="display mt-10 text-[40px] sm:text-[52px]">{title}</h1>
      <p className="mt-2 text-[14px] text-muted">Last updated {updated}</p>
      <div className="mt-8 space-y-5 text-[16px] leading-relaxed text-ink-2 [&_h2]:mt-8 [&_h2]:text-[20px] [&_h2]:font-bold [&_h2]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">{children}</div>
      <p className="mt-12 text-[14px]">
        <Link href="/" className="font-semibold underline">Back to Snapsolve</Link>
      </p>
    </div>
  );
}
