import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConfirmReturn } from "@/components/app/ConfirmReturn";

export const metadata: Metadata = { title: "Welcome" };

// Buyers coming back from Whop's fallback page land here: confirm, play the unlock moment, then the app.
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ paid?: string; ref?: string }> }) {
  const { paid, ref } = await searchParams;
  if (!paid || !ref) redirect("/solve");
  return <ConfirmReturn refId={ref.slice(0, 200)} />;
}
