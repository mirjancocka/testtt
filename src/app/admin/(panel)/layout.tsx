import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { SunMark } from "@/components/logo";
import { logoutAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-sand bg-ink text-cream lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block lg:py-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <SunMark className="h-7 w-7 text-saffron" />
            <span className="font-display text-xl">Al Sole</span>
          </Link>
          <div className="text-right text-sm text-cream/70 lg:mt-6 lg:text-left">
            <div className="font-medium text-cream">{user.name}</div>
            <div>{user.role === "owner" ? "Inhaber/in" : "Team"}</div>
          </div>
        </div>
        <AdminNav isOwner={user.role === "owner"} />
        <div className="hidden px-5 pb-6 lg:block">
          <Link href="/" className="block py-2 text-sm text-cream/70 hover:text-cream" target="_blank">Website ansehen ↗</Link>
          <form action={logoutAction}>
            <button className="py-2 text-sm text-cream/70 hover:text-cream" type="submit">Abmelden</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">
        <main className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">{children}</main>
        <form action={logoutAction} className="px-5 pb-8 lg:hidden">
          <button className="text-sm text-ink-soft underline" type="submit">Abmelden</button>
        </form>
      </div>
    </div>
  );
}
