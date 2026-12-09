import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <Logo />
        <p className="display mt-10 text-[64px]">404</p>
        <p className="mt-2 text-[17px] text-muted">This page doesn&apos;t exist, or it was deleted.</p>
        <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 font-semibold text-paper">
          Back to Snapsolve
        </Link>
      </div>
    </div>
  );
}
