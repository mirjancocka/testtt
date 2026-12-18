import type { Metadata } from "next";
import { getMe } from "@/lib/session";
import { getAnswers, getUsage } from "@/lib/appdata";
import { AccountClient } from "@/components/app/AccountClient";
import { shortName } from "@/components/funnel/types";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const me = (await getMe({ fresh: true }))!;
  const [answers, usage] = await Promise.all([getAnswers(me.id), getUsage(me)]);
  return (
    <AccountClient
      email={me.email}
      plan={me.plan.paid && me.plan.plan ? shortName(me.plan.plan.name) : null}
      status={me.plan.status ?? null}
      until={me.plan.until ?? null}
      answers={answers}
      usage={usage}
    />
  );
}
