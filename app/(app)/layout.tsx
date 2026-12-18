import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/session";
import { AppNav } from "@/components/app/AppNav";
import { shortName } from "@/components/funnel/types";

// The logged-in app is private: never indexed, never in the sitemap.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe();
  if (!me) redirect("/login");
  const planLabel = me.plan.paid && me.plan.plan ? shortName(me.plan.plan.name) : "Free";
  return (
    <div className="min-h-dvh">
      <AppNav planLabel={planLabel} />
      <main className="pb-28 lg:pb-12 lg:pl-[248px]">
        <div className="mx-auto max-w-[860px] px-4 pt-6 sm:px-6 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}
